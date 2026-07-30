import Link from "next/link";

export function Brand() {
  return (
    <Link href="/dashboard" className="flex items-center gap-2.5">
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <circle cx="12" cy="5" r="2.2" fill="currentColor" />
          <circle cx="5" cy="18" r="2.2" fill="currentColor" />
          <circle cx="19" cy="18" r="2.2" fill="currentColor" />
          <path
            d="M12 7.2v3.3M12 10.5 5.6 15.9M12 10.5l6.4 5.4"
            stroke="currentColor"
            strokeWidth="1.6"
            fill="none"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span className="text-sm font-bold tracking-tight text-foreground">
        CCNA <span className="text-primary">Academy</span>
      </span>
    </Link>
  );
}
