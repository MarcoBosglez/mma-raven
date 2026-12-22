// The logo: a white raven from the side, with a yellow eye.
// The colors are written out because the link preview images can't read the ones in globals.css.
// src/app/icon.svg (the favicon) is the same drawing: change both together.
const SHEEN = ["#ffffff", "#ececee", "#d4d4d8"]; // nearly flat: white with a touch of shade
const DARK = "#8a8a93"; // the tail and legs, behind the body
const EYE = "#ffd23f";
const PUPIL = "#07080c";

const TAIL = "M70 140 L18 186 L30 190 L40 182 L44 192 L84 150 Z";
const LEGS = "M104 140 L98 170 M118 134 L120 168";
const TOES = "M86 174 L98 170 L108 176 M110 172 L120 168 L132 172";
const BODY = "M132 36 C154 36 168 54 164 78 C160 108 138 134 106 144 C90 149 76 148 66 142 C74 104 96 46 132 36 Z";
const HACKLES = ["M161 70 L174 90 L157 84 Z", "M157 80 L168 100 L150 94 Z", "M150 90 L158 110 L141 102 Z"];
const BEAK = "M156 42 C172 40 190 48 199 60 C200 65 197 69 192 67 C182 68 170 73 159 78 Z";
const MOUTH = "M164 62 C174 61 184 62 192 64";
const WING = "M124 76 C142 86 142 116 122 132 C104 146 82 160 52 176 L62 162 L46 166 L60 152 L46 154 C68 124 92 84 124 76 Z";

const line = (stroke: string, strokeWidth: number) =>
  ({ fill: "none", stroke, strokeWidth, strokeLinecap: "round", strokeLinejoin: "round" }) as const;

// The outlines between overlapping parts are cut out, so whatever is behind shows through them.
// `id` keeps each drawing's gradient and cut-outs apart when there are several on a page.
// `gap`: draw the outlines in that color instead, for the link preview images, which can't cut.
export function Raven({
  size,
  id = "raven",
  blink = false,
  gap,
  className,
}: {
  size: number;
  id?: string;
  blink?: boolean;
  gap?: string;
  className?: string;
}) {
  const fill = `url(#${id}-sheen)`;
  const behind = (
    <>
      <path d={TAIL} fill={DARK} />
      <path d={LEGS} {...line(DARK, 7)} />
      <path d={TOES} {...line(DARK, 5)} />
      <path d={BODY} fill={fill} />
      {HACKLES.map((d) => (
        <path key={d} d={d} fill={fill} />
      ))}
    </>
  );
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 202 202"
      className={[blink && "raven-blink", className].filter(Boolean).join(" ") || undefined}
    >
      <defs>
        <linearGradient id={`${id}-sheen`} x1="40" y1="40" x2="190" y2="180" gradientUnits="userSpaceOnUse">
          {SHEEN.map((color, i) => (
            <stop key={color} offset={i / 2} stopColor={color} />
          ))}
        </linearGradient>
        {!gap && (
          <>
            <mask id={`${id}-cut`} maskUnits="userSpaceOnUse">
              <rect width="210" height="210" fill="#fff" />
              <path d={WING} {...line("#000", 7)} />
              <path d={BEAK} {...line("#000", 6)} />
              <circle cx="146" cy="52" r="10" fill="#000" />
            </mask>
            <mask id={`${id}-mouth`} maskUnits="userSpaceOnUse">
              <rect width="210" height="210" fill="#fff" />
              <path d={MOUTH} {...line("#000", 3.5)} />
            </mask>
          </>
        )}
      </defs>
      {gap ? (
        <>
          {behind}
          <path d={BEAK} {...line(gap, 6)} />
          <path d={BEAK} fill={fill} />
          <path d={MOUTH} {...line(gap, 3.5)} />
          <path d={WING} {...line(gap, 7)} />
          <circle cx="146" cy="52" r="10" fill={gap} />
        </>
      ) : (
        <>
          <g mask={`url(#${id}-cut)`}>{behind}</g>
          <path d={BEAK} fill={fill} mask={`url(#${id}-mouth)`} />
        </>
      )}
      <path d={WING} fill={fill} />
      <g className="raven-eye">
        <circle cx="146" cy="52" r="7" fill={EYE} />
        <circle cx="147.5" cy="52" r="2.6" fill={PUPIL} />
      </g>
    </svg>
  );
}
