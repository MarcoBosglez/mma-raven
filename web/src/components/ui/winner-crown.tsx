import { cn } from "@/lib/utils";

// A yellow crown over the winner's head. It's only a picture: the word "Winner" is always next to it.
export function WinnerCrown({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 18"
      aria-hidden="true"
      className={cn("pointer-events-none absolute left-1/2 z-20 -translate-x-1/2 drop-shadow-[0_1px_3px_rgba(0,0,0,.45)]", className)}
    >
      <path d="M2 16.5 3.4 5.2 8.6 10 12 2.6l3.4 7.4 5.2-4.8L22 16.5Z" fill="var(--eye)" />
      <circle cx="3.4" cy="4.2" r="1.7" fill="var(--eye)" />
      <circle cx="12" cy="1.9" r="1.7" fill="var(--eye)" />
      <circle cx="20.6" cy="4.2" r="1.7" fill="var(--eye)" />
    </svg>
  );
}
