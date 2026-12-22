import Link from "next/link";
import { ChevronLeft, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

// A section's title: big leaning capitals with a yellow icon, and the three-color stripe under them (red, yellow, blue).
export function Heading({
  icon: Icon,
  id,
  children,
  className,
}: {
  icon?: LucideIcon;
  id?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <h2 id={id} className={cn("h-section flex items-center gap-3", className)}>
      {Icon && <Icon aria-hidden="true" strokeWidth={2.2} className="size-7 flex-none text-eye desk:size-[34px]" />}
      <span>{children}</span>
    </h2>
  );
}

// The top of a page: the biggest leaning capitals on it.
export function PageTitle({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <h1 className={cn("font-display text-[clamp(40px,8vw,76px)] leading-[.92] font-black text-balance uppercase italic", className)}>
      {children}
    </h1>
  );
}

// Back to the page this one belongs to.
export function BackLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1 font-ui text-[15px] font-extrabold tracking-[.08em] text-ink2 uppercase hover:text-eye"
    >
      <ChevronLeft size={18} aria-hidden="true" /> {children}
    </Link>
  );
}

// A small yellow label above a title, like the event's series.
export function Kicker({ children, className }: { children: React.ReactNode; className?: string }) {
  return <p className={cn("kicker text-eye", className)}>{children}</p>;
}
