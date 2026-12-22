import { cn } from "@/lib/utils";

export type EventStat = { label: string; value: string; tone?: string };

// A card at a glance: its series, its name, when and where, and a few numbers about the picks. On the home page
// it's the next card; on a past card's page it's that card, with the name as the page's title.
export function EventBar({
  series,
  title,
  sub,
  stats,
  titleAs: Title = "p",
  children,
}: {
  series?: string;
  title: string;
  sub: string;
  stats: EventStat[];
  titleAs?: "h1" | "p";
  children?: React.ReactNode; // small print under the bar
}) {
  return (
    <div className="mt-7">
      <section
        aria-label={series ? `${series}: ${title}` : title}
        className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4 border border-l-[6px] border-line border-l-eye bg-linear-to-r from-[color-mix(in_srgb,var(--purple)_22%,var(--card))] to-card to-60% px-5 py-5 desk:px-[26px] desk:[clip-path:polygon(0_0,100%_0,calc(100%-18px)_100%,0_100%)]"
      >
        <div className="min-w-0">
          {series && <p className="kicker text-eye">{series}</p>}
          <Title className="font-display text-[clamp(36px,6vw,64px)] leading-[.9] font-black text-balance uppercase italic">{title}</Title>
          <p className="mt-2 text-[15px] text-ink2">{sub}</p>
        </div>
        <dl className="flex flex-wrap gap-y-3">
          {stats.map(({ label, value, tone }, i) => (
            // The label comes first for screen readers and shows under the number.
            <div key={label} className={cn("flex flex-col-reverse", i > 0 ? "border-l border-line px-4 desk:px-[22px]" : "pr-4 desk:pr-[22px]")}>
              <dt className="mt-1 font-ui text-xs font-bold tracking-[.1em] text-ink2 uppercase">{label}</dt>
              <dd className={cn("font-display text-[30px] leading-none font-black italic desk:text-[34px]", tone)}>{value}</dd>
            </div>
          ))}
        </dl>
      </section>
      {children && <div className="mt-2.5 space-y-1 text-[13px] leading-normal text-ink2">{children}</div>}
    </div>
  );
}
