import type { LastFight, Method, StatName, WeightClass, WinMethod } from "@/lib/data";
import type { BoutKind } from "@/lib/derive";

export type Locale = "en" | "es";

export const LOCALES: Locale[] = ["en", "es"];
export const LOCALE_COOKIE = "locale";
export const LOCALE_HEADER = "x-locale"; // set by src/proxy.ts on the /es addresses

// The address of a page in each language: "/past" and "/es/past".
export const inLocale = (path: string, locale: Locale) => (locale === "es" ? `/es${path === "/" ? "" : path}` : path);
export const withoutLocale = (path: string) => path.replace(/^\/es(?=\/|$)/, "") || "/";

export type PageLabel = { title: string; description: string };
export type FightLabel = {
  red: string; // full names
  blue: string;
  event: string;
  date: string;
  pick?: { name: string; pct: number; odds?: boolean }; // odds: a coin flip, so the pick is the betting favorite
  result?: { winner?: string; loser?: string };
};

// Every visible string on the site. Sentences built from data are
// functions, so each language controls its own word order.
export type Dictionary = {
  // Titles and descriptions for Google and link previews. Only here, not on the page.
  seo: {
    // `picks` has the top fights, `more` is how many are left
    home: (card: { event: string; date: string; picks: { name: string; over: string; pct: number }[]; more: number }) => PageLabel;
    past: PageLabel;
    event: (event: { event: string; date: string; model: number; fights: number }) => PageLabel;
    fight: (fight: FightLabel) => PageLabel;
    about: (trainedOn: string, testedOn: string) => PageLabel;
    search: PageLabel;
    fighter: (f: { name: string; fights: number; next?: { opponent: string; event: string; date: string } }) => PageLabel;
    fantasy: PageLabel;
    fantasyFight: (f: { red: string; blue: string; pick?: { name: string; pct: number } }) => PageLabel;
  };
  nav: { label: string; nextCard: string; past: string; fantasy: string; search: string; about: string };
  backToTop: string;
  language: string; // the group of flag buttons
  // The bar that offers the Spanish version to visitors from Spanish-speaking countries. Only es is shown.
  spanishOffer: { body: string; link: string; close: string };
  logo: { home: string };
  notice: { title: string; body: string };
  common: {
    rank: (n: number) => string;
    champion: string;
  };
  kind: Record<Extract<BoutKind, "upset" | "flip" | "noPick">, string> & { oddsDecided: string };
  card: {
    title: string;
    overTitle: string; // once it's over
    meta: (date: string, updated: string) => string;
    filter: string;
    all: string;
    main: string;
    prelims: string;
    mainEvent: string;
    coMain: string;
    rounds: (n: number) => string;
    ourPick: string;
    authorPick: string; // the site author's own pick, next to the model's
    confidence: (n: number) => string; // how sure he is, 1 to 5
    noPick: string;
    // `agrees` with the pick: undefined without one
    odds: (name: string, pct: number, agrees?: boolean) => string;
    noOdds: string;
    debut: (names: string[]) => string; // no pick
    debutPick: (names: string[]) => string; // there's a pick
    details: string; // link to the fight's page
    of: (red: string, blue: string) => string; // after `details`, for screen readers
    noStats: string;
  };
  weight: Record<WeightClass, string>;
  accuracy: {
    title: string;
    runningTitle: string;
    guessNote: string; // the dashed line
    cardColumn: string;
    recent: (cards: number) => string;
    since: (year: string) => string;
    bySure: string;
    chance: string; // column: the model's chance for its pick
    right: string; // column: how often those picks won
    fights: string; // column
    seeCards: string;
    authorTitle: string; // the author's picks next to the model's
    author: string;
    authorModel: string; // the model on the same fights
    authorNote: (since: string) => string;
    bettingIf: string; // said apart, so it can stand out: nobody bet this money
    bettingTitle: (stake: number) => string;
    bettingNote: string;
    year: string;
    bets: string;
    profit: string;
    total: string;
  };
  // The home page.
  home: {
    sections: string; // the menu of the page's sections
    mainEvent: string;
    restOfCard: string;
    lastCard: string;
    accuracy: string;
    faq: string;
    trackRecord: string;
    picks: string;
    average: string;
    close: string;
    picksRight: string;
    redCorner: string;
    blueCorner: string;
    model: string;
    odds: string;
    favorite: string;
    pickTag: (pct: number) => string;
    rank: string;
    unranked: string; // short, in place of a rank
    last5: string;
    win: string;
    loss: string;
    likely: string;
    likelyBy: (by: string) => string; // after the name, in the yellow part
    chance: string;
    judges: string;
    result: string;
    breakdown: string;
    noteFor: (red: string, blue: string) => string;
    closeNote: string;
    methodShort: { ko: string; sub: string; dec: string };
    defeated: (winner: string, loser: string) => string;
    versus: string;
    ours: string;
    favorites: string;
    fullAccuracy: string;
    seasons: string;
  };
  questions: {
    title: string;
    list: (fights: string, model: string, market: string) => { question: string; answer: string }[];
  };
  past: {
    title: string;
    fights: (n: number) => string;
    backtest: string;
    back: string;
    winner: string;
    draw: string;
    noContest: string;
    odds: (name: string, pct: number, agrees?: boolean) => string;
    noOdds: string;
    titleBout: string;
    right: string;
    wrong: string;
    authorRight: string; // for screen readers, next to his pick
    authorWrong: string;
    authorScore: (right: number, model: number, fights: number) => string; // on one card
  };
  method: Record<Method, string>;
  compare: {
    seeAll: (fights: number) => string;
  };
  methods: Record<WinMethod, string> & {
    by: Record<WinMethod, string>; // inside `likeliest`
  };
  // A fighter's last five fights.
  lastFights: {
    title: (n: number) => string;
    before: (n: number) => string; // on a past fight's photo, so short
    results: Record<LastFight["result"], (opponent: string) => string>;
    // what the opponent was ranked that night
    rank: (n: number) => string;
    champion: string;
    unranked: string;
    outside: string; // not a UFC fight, so no rankings
    round: (n: number) => string;
  };
  // A fight's own page.
  fight: {
    next: string; // back to the next card
    kicker: string;
    pastKicker: string;
    question: (red: string, blue: string) => string;
    pastQuestion: (red: string, blue: string) => string;
    title: string; // title bout
    note: string; // the author's comment on the fight
    won: (winner: string, loser: string, by?: string, when?: { round: number; time: string }) => string;
    by: Record<Exclude<Method, "other">, string>; // inside `won`
    noWinner: (why: string) => string; // draw or no contest
    chance: (pick: string, other: string, pct: number) => string;
    chancePast: (pick: string, pct: number, right?: boolean) => string;
    close: string;
    oddsDecided: (lean: string, pct: number, pick: string, past: boolean, right?: boolean) => string;
    noPick: string;
    ending: (name: string, by: string, pct: number, judges: number) => string;
    // `agrees` with the model: undefined when the model has no pick
    market: (name: string, pct: number, agrees: boolean | undefined, past: boolean) => string;
    noMarket: string;
    debut: (names: string[], past: boolean) => string;
    tape: string;
    tapeRows: Record<"record" | "ufcRecord" | "age" | "height" | "reach" | "stance", string>;
    stances: Record<string, string>;
    stats: string;
    statRows: Record<StatName, string>;
    statsNote: string;
    others: string;
  };
  about: {
    title: string;
    subtitle: string;
    // Text between ** and ** is shown in bold yellow (numbers, mostly).
    intro: string;
    notAi: { title: string; body: string }; // what kind of model it is: not an AI chatbot
    accuracy: {
      title: string;
      model: string; // how often the model's picks were right
      favorites: string; // how often the betting favorites won
      favoritesLost: string;
      note: (fights: string) => string;
    };
    facts: { title: string; body: string }[]; // short cards: when picks change, odds, backtest, luck, support
    portfolio: string;
    github: string;
    coffee: string;
    numbers: string;
    trainedOn: string;
    fights: string;
    fighters: string;
    events: string;
    testedOn: string;
    builtWith: string;
    howTitle: string;
    steps: { title: string; body: string }[];
    // Our picks next to the betting favorites.
    versus: {
      title: string;
      byYear: string;
      year: string;
      ours: string;
      favorites: string;
      fights: string;
      all: string;
      yearNote: string;
      split: string;
      same: string;
      sameNote: (right: string, fights: string) => string;
      different: string;
      differentNote: (right: string, fights: string, odds: string) => string;
    };
  };
  search: {
    title: string;
    label: string; // above the box
    placeholder: string;
    hint: string; // before two letters are typed
    found: (fighters: number, fights: number) => string;
    none: (query: string) => string;
    more: (fighters: number) => string; // matches that aren't shown
    fights: (n: number) => string; // under a fighter's name
    profile: string; // link to their page on ufcstats.com
    nextCard: string;
    vs: (opponent: string) => string; // a fight that hasn't happened yet
  };
  fighter: {
    kicker: string;
    next: string; // their fight on the next card
    fights: string; // the list of their fights with a prediction
    record: (right: number, fights: number) => string; // the model on this fighter's finished fights
  };
  // Fights that were never booked.
  fantasy: {
    title: string;
    intro: string;
    rules: string;
    updated: (date: string) => string;
    featured: string; // the list of matchups picked by hand
    build: string; // the part where you pick two fighters
    buildNote: string;
    first: string; // label of the first fighter's box
    second: string; // label of the opponent's box
    placeholder: string;
    pickFirst: string;
    opponents: (n: number) => string; // how many the first fighter can face
    noMatch: string;
    change: string; // button to pick someone else
    loading: string;
    failed: string;
    noChance: string; // a pair the model has nothing for
    kicker: string;
    notCounted: string;
    others: string; // the other fantasy fights under one
  };
  notFound: { title: string; body: string };
  footer: {
    madeBy: (name: string) => string;
    portfolio: string;
    coffee: string;
    disclaimerTitle: string;
    disclaimer: (name: string) => string;
    sources: string;
    stats: string;
    photos: string;
    pastOdds: string;
    pastFights: string;
    otherFights: string;
    pastRankings: string;
    news: string;
  };
};
