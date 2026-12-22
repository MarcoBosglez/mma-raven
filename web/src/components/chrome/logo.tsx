import { Raven } from "@/components/ui/raven";
import { SITE_NAME } from "@/lib/site";

// The raven and the name on their own, with no box around them. The eye blinks.
export function Logo() {
  return (
    <span className="inline-flex items-center gap-2">
      <Raven size={46} id="logo" blink className="flex-none drop-shadow-[0_2px_10px_rgba(138,92,255,.45)]" />
      <span className="font-display text-[32px] leading-none font-black tracking-[.02em] text-ink uppercase italic">
        {SITE_NAME}
      </span>
    </span>
  );
}
