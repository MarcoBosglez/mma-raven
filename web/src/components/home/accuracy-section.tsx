"use client";

import Link from "next/link";
import { ArrowRight, CircleCheckBig, LineChart } from "lucide-react";
import { AccuracyChart } from "@/components/home/accuracy-chart";
import { useLocale } from "@/components/providers/locale-provider";
import { ButtonLink } from "@/components/ui/button";
import { Heading } from "@/components/ui/heading";
import { ShareBar } from "@/components/ui/share-bar";
import { RightWrong } from "@/components/ui/win-loss";
import type { Accuracy, PastEvent } from "@/lib/data";
import {
  pickedRight,
  readAccuracy,
  readPastBout,
  scoreAuthor,
  scoreCard,
  summarize,
} from "@/lib/derive";
import { money, STAKE } from "@/lib/betting";
import { dateWithYear, shortDate, thousands } from "@/lib/format";
import { cn } from "@/lib/utils";

const FIGHTS_SHOWN = 6;

function Big({
  label,
  right,
  total,
  tone = "text-ink",
}: {
  label: string;
  right: number;
  total: number;
  tone?: string;
}) {
  return (
    <div className="flex flex-col-reverse justify-end">
      <dd>
        <div
          className={cn(
            "font-display text-[46px] leading-none font-black italic desk:text-[56px]",
            tone,
          )}
        >
          {((right / total) * 100).toFixed(1)}%
        </div>
        <div className="mt-1 font-mono text-xs text-ink2">
          {thousands(right)} / {thousands(total)}
        </div>
      </dd>
      <dt className="kicker text-ink2">{label}</dt>
    </div>
  );
}

// The last finished card: our score, and each fight with whether we called it.
function LastCard({ last }: { last: PastEvent }) {
  const { t, locale } = useLocale();
  const score = scoreCard(last.bouts);
  const sum = summarize(last.bouts);
  const author = scoreAuthor(last.bouts);
  const stats = [
    {
      label: t.home.picksRight,
      value: `${score.model} / ${score.fights}`,
      tone: "text-blue",
    },
    { label: t.home.average, value: `${sum.averagePct}%` },
    { label: t.home.close, value: String(sum.close) },
  ];
  return (
    <div className="border border-line bg-card px-5 py-[18px]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-[26px] leading-none font-black uppercase italic">
            {last.title}
          </h3>
          <p className="kicker mt-1.5 text-ink2">
            {last.series && <>{last.series} · </>}
            {shortDate(last.date, locale)}
          </p>
        </div>
        {!last.live && (
          <span className="slant bg-card2 px-2.5 py-1">
            <span className="block font-ui text-[13px] font-extrabold tracking-[.12em] text-ink2 uppercase">
              {t.past.backtest}
            </span>
          </span>
        )}
      </div>
      <dl className="mt-3.5 mb-1.5 grid grid-cols-[1fr_auto] items-baseline gap-x-4 gap-y-1.5">
        {stats.map(({ label, value, tone }) => (
          <div key={label} className="contents">
            <dt className="text-sm text-ink2">{label}</dt>
            <dd
              className={cn(
                "text-right font-display text-[26px] leading-none font-black italic",
                tone,
              )}
            >
              {value}
            </dd>
          </div>
        ))}
      </dl>
      <ul>
        {last.bouts.slice(0, FIGHTS_SHOWN).map((bout) => {
          const { winner } = readPastBout(bout);
          const right = pickedRight(bout);
          const loser = winner === "red" ? "blue" : "red";
          return (
            <li
              key={bout.id}
              className="flex items-center justify-between gap-3 border-t border-line py-2 text-[15px]"
            >
              <Link
                href={`/fights/${bout.slug}`}
                className="min-w-0 hover:text-eye"
              >
                {winner
                  ? t.home.defeated(bout[winner].lastName, bout[loser].lastName)
                  : `${bout.red.lastName} vs ${bout.blue.lastName} · ${bout.result === "draw" ? t.past.draw : t.past.noContest}`}
              </Link>
              {right === undefined ? (
                <span className="w-[30px] text-center text-ink3">–</span>
              ) : (
                <RightWrong right={right} />
              )}
            </li>
          );
        })}
      </ul>
      {author.fights > 0 && (
        <p className="mt-2 text-[13px] text-ink2">
          {t.past.authorScore(author.right, author.model, author.fights)}
        </p>
      )}
      <ButtonLink href={`/past/${last.id}`} look="text" className="mt-2">
        {t.compare.seeAll(last.bouts.length)}
      </ButtonLink>
    </div>
  );
}

// How often the picks at each level of confidence won, as leaning bars.
function Calibration({ bands }: { bands: Accuracy["bands"] }) {
  const { t } = useLocale();
  return (
    <div className="border border-line bg-card px-[18px] py-4">
      <h3 className="kicker text-ink2">{t.accuracy.bySure}</h3>
      <table className="mt-1.5 w-full border-separate border-spacing-y-2 text-left">
        <thead className="sr-only">
          <tr>
            <th scope="col">{t.accuracy.chance}</th>
            <th scope="col">{t.accuracy.right}</th>
            <th scope="col">{t.accuracy.fights}</th>
          </tr>
        </thead>
        <tbody>
          {bands.map(({ from, to, right, fights }) => {
            const pct = (right / fights) * 100;
            return (
              <tr key={from}>
                <th
                  scope="row"
                  className="w-[84px] font-ui text-base font-extrabold whitespace-nowrap"
                >
                  {from}–{to}%
                </th>
                <td className="px-2">
                  <i
                    aria-hidden="true"
                    className="block h-3.5 -skew-x-12 bg-card2"
                  >
                    <i
                      className="block h-full"
                      style={{ width: `${pct}%`, background: "var(--eye)" }}
                    />
                  </i>
                  <span className="sr-only">{pct.toFixed(0)}%</span>
                </td>
                <td
                  aria-hidden="true"
                  className="w-[46px] text-right font-display text-lg font-black italic"
                >
                  {pct.toFixed(0)}%
                </td>
                <td className="w-[52px] text-right font-mono text-[11px] text-ink2">
                  {thousands(fights)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// What $10 on every pick would have made each year, worked out after the fact. "If" stands out: nobody bet it.
function Betting({ years }: { years: Accuracy["betting"] }) {
  const { t } = useLocale();
  const all = years.reduce((sum, y) => ({ bets: sum.bets + y.bets, profit: sum.profit + y.profit }), { bets: 0, profit: 0 });
  const tone = (n: number) => (n < 0 ? "text-red" : "text-blue");
  const cell = "px-2 py-1.5 text-right font-mono text-[13px]";
  return (
    <div className="mt-3.5 grid gap-x-10 border border-line bg-card px-[18px] py-4 desk:grid-cols-[minmax(0,460px)_minmax(0,1fr)]">
      <h3 className="font-display text-[22px] leading-tight font-black uppercase italic desk:col-span-2">
        <em className="text-eye underline decoration-2 underline-offset-4">{t.accuracy.bettingIf}</em> {t.accuracy.bettingTitle(STAKE)}
      </h3>
      <table className="mt-2 w-full text-left">
        <thead>
          <tr className="kicker text-ink2">
            <th scope="col" className="py-1.5 pr-2 font-[inherit]">{t.accuracy.year}</th>
            <th scope="col" className="px-2 py-1.5 text-right font-[inherit]">{t.accuracy.bets}</th>
            <th scope="col" className="px-2 py-1.5 text-right font-[inherit]">{t.accuracy.right}</th>
            <th scope="col" className="py-1.5 pl-2 text-right font-[inherit]">{t.accuracy.profit}</th>
          </tr>
        </thead>
        <tbody>
          {years.map((y) => (
            <tr key={y.year} className="border-t border-line">
              <th scope="row" className="py-1.5 pr-2 font-ui text-base font-extrabold">{y.year}</th>
              <td className={cell}>{thousands(y.bets)}</td>
              <td className={cell}>{((y.right / y.bets) * 100).toFixed(1)}%</td>
              <td className={cn(cell, "pr-0 font-ui text-base font-extrabold", tone(y.profit))}>{money(y.profit)}</td>
            </tr>
          ))}
          <tr className="border-t-2 border-line">
            <th scope="row" className="py-1.5 pr-2 font-ui text-base font-extrabold">{t.accuracy.total}</th>
            <td className={cell}>{thousands(all.bets)}</td>
            <td className={cell} />
            <td className={cn(cell, "pr-0 font-ui text-base font-extrabold", tone(all.profit))}>{money(all.profit)}</td>
          </tr>
        </tbody>
      </table>
      <p className="mt-2 text-[13.5px] leading-normal text-ink2 desk:mt-4 desk:max-w-[420px]">{t.accuracy.bettingNote}</p>
    </div>
  );
}

// The band across the page with how we've done: the last card, then the accuracy over every card.
export function TrackRecord({
  accuracy,
  last,
}: {
  accuracy: Accuracy;
  last: PastEvent;
}) {
  const { t, locale } = useLocale();
  const { points, total } = readAccuracy(accuracy.cards);
  const { tested, seasons, bands, author } = accuracy;
  const favorites = accuracy.cards.reduce((sum, c) => sum + c.market, 0);

  return (
    <div className="relative mx-[calc(50%-50vw)] mt-14 border-y border-line bg-bg2">
      <i
        aria-hidden="true"
        className="absolute inset-x-0 -top-[5px] h-[5px]"
        style={{ background: "var(--stripe)" }}
      />
      <div className="mx-auto max-w-[1180px] px-4 pt-[30px] pb-[52px] desk:px-7">
        <p className="font-display text-[38px] leading-none font-black uppercase italic desk:text-[46px]">
          {t.home.trackRecord}
        </p>

        <section
          id="last-card"
          aria-labelledby="last-card-title"
          className="mt-6 scroll-mt-16"
        >
          <Heading icon={CircleCheckBig}>
            <span id="last-card-title">{t.home.lastCard}</span>
          </Heading>
          <div className="mt-4 grid items-start gap-[18px] desk:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
            <LastCard last={last} />
            <div className="flex flex-col gap-3">
              <dl className="grid grid-cols-2 gap-3 border border-line bg-card px-[18px] py-4">
                <Big
                  label={t.accuracy.recent(points.length)}
                  right={total.right}
                  total={total.fights}
                  tone="text-eye"
                />
                <Big
                  label={t.accuracy.since(seasons[0].year)}
                  right={tested.right}
                  total={tested.n}
                />
              </dl>
              <div className="border border-line bg-card px-[18px] py-4">
                <h3 className="kicker text-ink2">{t.home.versus}</h3>
                <div className="mt-2.5 grid gap-2">
                  <ShareBar
                    label={t.home.ours}
                    pct={(total.right / total.fights) * 100}
                    color="var(--eye)"
                  />
                  <ShareBar
                    label={t.home.favorites}
                    pct={(favorites / total.fights) * 100}
                    color="var(--blue)"
                  />
                </div>
                <p className="mt-2 font-mono text-[11px] text-ink3">
                  {t.accuracy.recent(points.length)} ·{" "}
                  {t.past.fights(total.fights)}
                </p>
              </div>
              <ButtonLink href="#accuracy" look="text" className="self-start">
                {t.home.fullAccuracy}
              </ButtonLink>
            </div>
          </div>
        </section>

        <section
          id="accuracy"
          aria-labelledby="accuracy-title"
          className="mt-12 scroll-mt-16"
        >
          <Heading icon={LineChart}>
            <span id="accuracy-title">{t.accuracy.title}</span>
          </Heading>
          <div className="mt-4 grid items-start gap-[18px] desk:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
            <div className="min-w-0 border border-line bg-card px-4 py-4 desk:px-[18px]">
              <h3 className="kicker text-ink2">{t.accuracy.runningTitle}</h3>
              <AccuracyChart points={points} />
              <p className="mt-1.5 text-[12.5px] font-semibold text-ink2">
                {t.accuracy.guessNote}
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <Calibration bands={bands} />
              {author.fights > 0 && author.since && (
                <div className="border border-line bg-card px-[18px] py-4">
                  <h3 className="kicker text-ink2">{t.accuracy.authorTitle}</h3>
                  <dl className="mt-3 grid grid-cols-2 gap-3">
                    <Big
                      label={t.accuracy.author}
                      right={author.right}
                      total={author.fights}
                    />
                    <Big
                      label={t.accuracy.authorModel}
                      right={author.model}
                      total={author.fights}
                      tone="text-eye"
                    />
                  </dl>
                  <p className="mt-3 text-[12.5px] leading-normal text-ink2">
                    {t.accuracy.authorNote(dateWithYear(author.since, locale))}
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="slant mt-3.5 border-l-[6px] border-eye bg-card px-[18px] py-2.5">
            <div className="flex flex-wrap items-baseline gap-x-[26px] gap-y-1.5">
              <h3 className="kicker text-ink2">{t.home.seasons}</h3>
              <dl className="contents">
                {seasons.map(({ year, modelPct, n }) => (
                  <div
                    key={year}
                    className="flex items-baseline gap-1.5 font-ui text-[19px] font-extrabold"
                  >
                    <dt>{year}</dt>
                    <dd className="text-eye italic" title={t.past.fights(n)}>
                      {modelPct.toFixed(1)}%
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          {accuracy.betting.length > 0 && <Betting years={accuracy.betting} />}

          <ButtonLink href="/past" className="mt-5">
            {t.accuracy.seeCards}
          </ButtonLink>
        </section>
      </div>
    </div>
  );
}
