# Land Navigation

The public web Land section has one entry point: `/land`.

## Route Structure

| Route | Purpose | Selected Land section |
| --- | --- | --- |
| `/land` | Task-focused overview | Overview |
| `/land/explore` | Illustrative county and property examples | Explore |
| `/land/compare` | Educational comparison using submitted assumptions | Compare |
| `/land/checklist` | Public reference checklist | Due Diligence |
| `/land/before-you-pay` | Deposit preparation guide | Due Diligence |
| `/land/opportunities/[id]` | Existing authenticated opportunity detail | Due Diligence |
| `/land-decision-safety` | Permanent HTTP 308 redirect to `/land` | Overview |

All `/land` routes inherit `LandNavigation` through the shared layout. Subpages provide a Land overview return link. Checklist and deposit guidance are sibling links within Due Diligence. Existing opportunity URLs remain available; this change does not add opportunity creation, professional booking, payments, or sharing.

The overview uses the global app frame, including the same brand, account controls, theme, and primary navigation as the tools. Its three task entries lead directly to investigating a plot, exploring county examples, or comparing assumptions. The public checklist is explicitly a reference, not saved progress. County data remains clearly illustrative.

New links should target `/land`, not the legacy redirect. `/land-decision-safety` has been removed from the sitemap; old bookmarks remain valid through the redirect.

## Verification

With the local web server running and Playwright available through Node module resolution:

```powershell
node scripts/verify-land-navigation.cjs
node scripts/verify-land-hardening.cjs
```

Navigation checks cover the redirect, six direct routes, selected sections, one main landmark, overview actions, image loading, mobile overflow and navigation back to the overview. Screenshots and results are stored in `artifacts/hardening/2026-09-05-land-navigation` (generated locally, not kept in Git).

Private hardening checks use mocked API requests and do not modify user data.
