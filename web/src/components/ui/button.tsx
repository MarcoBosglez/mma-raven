import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";

const LOOK = {
  // yellow, for the one thing to do next
  primary: "h-11 bg-eye pr-4 pl-5 text-[15px] text-eye-ink hover:bg-ink",
  // outlined, for the rest
  secondary: "h-11 border border-line bg-card px-5 text-[15px] text-ink hover:border-eye hover:text-eye",
  // a link in the text, with an arrow
  text: "text-[15px] text-eye hover:text-ink",
};

// Every button-looking link on the site. Links that leave the site open in a new tab and show an arrow out.
export function ButtonLink({
  href,
  look = "primary",
  arrow = true,
  className,
  children,
}: {
  href: string;
  look?: keyof typeof LOOK;
  arrow?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  const outside = /^https?:/.test(href);
  const Icon = outside ? ExternalLink : ArrowRight;
  const style = cn(
    "inline-flex items-center gap-1.5 font-ui font-extrabold tracking-[.06em] uppercase transition-colors",
    LOOK[look],
    className,
  );
  const content = (
    <>
      {children}
      {arrow && <Icon size={outside ? 15 : 17} aria-hidden="true" className="flex-none" />}
    </>
  );
  return outside ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={style}>
      {content}
    </a>
  ) : (
    <Link href={href} className={style}>
      {content}
    </Link>
  );
}
