[CmdletBinding()]
param(
    [string]$BaseUrl = "http://localhost:3000",
    [string]$OutputRoot = (Join-Path $PSScriptRoot "..\artifacts\ui-captures\responsive"),
    [string]$ChromePath = "C:\Program Files\Google\Chrome\Application\chrome.exe"
)

$ErrorActionPreference = "Stop"
Set-StrictMode -Version Latest

$viewports = @(
    [pscustomobject]@{ Name = "phone"; Width = 390; Height = 844 },
    [pscustomobject]@{ Name = "tablet"; Width = 768; Height = 1024 },
    [pscustomobject]@{ Name = "desktop"; Width = 1440; Height = 900 }
)

$routes = @(
    [pscustomobject]@{ Name = "learn-tracks"; Path = "/learn/tracks" },
    [pscustomobject]@{ Name = "learn-track-money-foundations"; Path = "/learn/tracks/money-foundations" },
    [pscustomobject]@{ Name = "learn-lesson-slide"; Path = "/learn/lessons/113" },
    [pscustomobject]@{ Name = "learn-lesson-exercise"; Path = "/learn/lessons/113?step=6" },
    [pscustomobject]@{ Name = "learn-practice"; Path = "/learn/practice" }
)

if (-not (Test-Path -LiteralPath $ChromePath)) {
    throw "Chrome was not found at $ChromePath. Pass -ChromePath with the installed executable."
}

try {
    $response = Invoke-WebRequest -UseBasicParsing -Uri $BaseUrl -TimeoutSec 10
    if ($response.StatusCode -ge 400) {
        throw "The web app returned HTTP $($response.StatusCode)."
    }
}
catch {
    throw "The web app is not ready at $BaseUrl. Start apps/web before capturing. $($_.Exception.Message)"
}

$stamp = Get-Date -Format "yyyy-MM-dd-HHmmss"
$runDirectory = [IO.Path]::GetFullPath((Join-Path $OutputRoot $stamp))
New-Item -ItemType Directory -Path $runDirectory -Force | Out-Null

$tempRoot = [IO.Path]::GetFullPath($env:TEMP)
$profileDirectory = [IO.Path]::GetFullPath((Join-Path $tempRoot "pesaroute-capture-$([guid]::NewGuid().ToString('N'))"))
if (-not $profileDirectory.StartsWith($tempRoot, [StringComparison]::OrdinalIgnoreCase)) {
    throw "Refusing to create a browser profile outside the system temporary directory."
}

$manifest = @()

try {
    foreach ($viewport in $viewports) {
        $viewportDirectory = Join-Path $runDirectory $viewport.Name
        New-Item -ItemType Directory -Path $viewportDirectory -Force | Out-Null

        foreach ($route in $routes) {
            $uri = "$($BaseUrl.TrimEnd('/'))$($route.Path)"
            $outputPath = [IO.Path]::GetFullPath((Join-Path $viewportDirectory "$($route.Name).png"))
            $arguments = @(
                "--headless=new",
                "--disable-gpu",
                "--hide-scrollbars",
                "--no-first-run",
                "--user-data-dir=$profileDirectory",
                "--window-size=$($viewport.Width),$($viewport.Height)",
                "--virtual-time-budget=3000",
                "--screenshot=$outputPath",
                $uri
            )

            & $ChromePath @arguments | Out-Null
            if ($LASTEXITCODE -ne 0 -or -not (Test-Path -LiteralPath $outputPath)) {
                throw "Chrome failed to capture $uri at $($viewport.Width)x$($viewport.Height)."
            }

            $file = Get-Item -LiteralPath $outputPath
            if ($file.Length -lt 5000) {
                throw "Capture $($file.FullName) is unexpectedly small ($($file.Length) bytes)."
            }

            $manifest += [pscustomobject]@{
                route = $route.Name
                url = $uri
                viewport = $viewport.Name
                width = $viewport.Width
                height = $viewport.Height
                path = $file.FullName
                bytes = $file.Length
                captured_at = (Get-Date).ToString("o")
            }
        }
    }

    $manifestPath = Join-Path $runDirectory "manifest.json"
    $manifest | ConvertTo-Json -Depth 4 | Set-Content -LiteralPath $manifestPath -Encoding utf8
    Write-Output $runDirectory
}
finally {
    if (Test-Path -LiteralPath $profileDirectory) {
        $resolvedProfile = [IO.Path]::GetFullPath($profileDirectory)
        if ($resolvedProfile.StartsWith($tempRoot, [StringComparison]::OrdinalIgnoreCase)) {
            Remove-Item -LiteralPath $resolvedProfile -Recurse -Force
        }
    }
}
