import Image from "next/image";

export function BrandLogo({
  className = "h-8 w-auto",
  priority = false
}: {
  className?: string;
  priority?: boolean;
}) {
  return (
    <Image
      alt="PesaRoute"
      className={`${className} dark:brightness-0 dark:invert`}
      height={40}
      priority={priority}
      sizes="(max-width: 640px) 124px, 160px"
      src="/brand/pesaroute-logo.png"
      width={160}
    />
  );
}
