// LED dot-matrix & pixel-art icon renderer: each string row is a line of dots.
const RAINBOW = ["#ffb02e", "#3ddc84", "#22b8f0", "#7b5cff", "#ff4fb8", "#ff8a3d"];

const palette: Record<string, string> = {
  W: "#e9efe9",
  S: "#b7c2bd",
  G: "#6c7a75",
  D: "#24302c",
  K: "#07100d",
  L: "#3ddc84",
  M: "#22b8f0",
  T: "#7b5cff",
  B: "#ffb02e",
};

function rainbowAt(x: number) {
  const p = Math.min(0.9999, Math.max(0, x)) * (RAINBOW.length - 1);
  const i = Math.floor(p);
  const f = p - i;
  const a = parseInt(RAINBOW[i].slice(1), 16);
  const b = parseInt(RAINBOW[i + 1].slice(1), 16);
  const ch = (s: number) => Math.round(((a >> s) & 255) * (1 - f) + ((b >> s) & 255) * f);
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
}

export function Pixel({
  map,
  size = 6,
  className = "",
  title,
  colorfulDots = true,
}: {
  map: string[];
  size?: number;
  className?: string;
  title?: string;
  colorfulDots?: boolean;
}) {
  const w = Math.max(...map.map((r) => r.length));
  const h = map.length;
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      width={w * size}
      height={h * size}
      className={colorfulDots ? `shrink-0 ${className}` : `pixelated ${className}`}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      {map.flatMap((row, y) =>
        [...row].map((c, x) => {
          if (!palette[c]) return null;
          if (!colorfulDots) {
            return <rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} fill={palette[c]} />;
          }
          const isDark = c === "D" || c === "K";
          const isMid = c === "M" || c === "S" || c === "G";
          const fill = isDark
            ? "rgba(255,255,255,0.16)"
            : rainbowAt((x / Math.max(1, w)) * 0.72 + (y / Math.max(1, h)) * 0.28);
          const r = isDark ? 0.24 : isMid ? 0.34 : 0.42;
          return <circle key={`${x}-${y}`} cx={x + 0.5} cy={y + 0.5} r={r} fill={fill} />;
        }),
      )}
    </svg>
  );
}

/* ---------- Sprites & Icons ---------- */

export const robot = [
  "...........L........",
  "...........G........",
  "......SWWWWWWWS.....",
  ".....WWWWWWWWWWW....",
  "....LWKKKKKKKKKWL...",
  "...LLWKKLKKKLKKWLL..",
  "...LLWKLKLKLKLKWLL..",
  "....LWKKKKKKKKKWL...",
  ".....WWWWWWWWWWW....",
  "......SSGGGGGSS.....",
  "...MMWWWWWWWWWWWMM..",
  "..MLLWSWWLLLWWSWLLM.",
  "..MLLWSWLDLDLWSWLLM.",
  ".MLL.WSWWLLLWWSW.LLM",
  ".ML..WSWWWWWWWSW..LM",
  ".M..WWGDDDLDDDGWW..M",
  "....WW.SWWWWWS.WW...",
  "......SWWW.WWWS.....",
  "......SWWW.WWWS.....",
  "......GLLG.GLLG.....",
  ".....DDDDD.DDDDD....",
];

export const flag = [
  "BLLLLLLLL..",
  "BLLLDDDLLL.",
  "BLLDLLLDLLL",
  "BLLDLDLDLL.",
  "BLLLDLDLL..",
  "BLLLLDLLLL.",
  "BLLLLLLLLLL",
  "B..........",
  "B..........",
  "B..........",
  "B..........",
  "B..........",
];

export const shield = [
  "..LLLLLLL..",
  ".LLLLLLLLL.",
  "LLLKKKKKLLL",
  "LLKKLLLKKLL",
  "LLKKLKLKKLL",
  "LLKKLLLKKLL",
  "LLKKKLKKKLL",
  ".LLKKKKKLL.",
  "..LLKKKLL..",
  "...LLLLL...",
  "....LLL....",
];

export const keyboard = [
  "LLLLLLLLLLLLLL",
  "LKKKKKKKKKKKKL",
  "LKLKLKLKLKLKKL",
  "LKKKKKKKKKKKKL",
  "LKKLKLKLKLKLKL",
  "LKKKKKKKKKKKKL",
  "LKKKLLLLLLKKKL",
  "LKKKKKKKKKKKKL",
  "LLLLLLLLLLLLLL",
];

export const pixelFlag = [
  "LLLLLLLL..",
  "LLLLLLLLL.",
  "LLLLLLLLLL",
  "LLLLLLLLL.",
  "LLLLLLLL..",
  "L.........",
  "L.........",
  "L.........",
  "L.........",
];

export const heart = [".LL.LL.", "LLLLLLL", "LLLLLLL", ".LLLLL.", "..LLL..", "...L..."];

export const coin = ["..LLL..", ".LMMML.", "LMLLLML", "LMLMLML", "LMLLLML", ".LMMML.", "..LLL.."];

export const chip = [
  ".T.T.T.T.",
  "TTTTTTTTT",
  ".TDDDDDT.",
  "TTDLLLDTT",
  ".TDLKLDT.",
  "TTDLLLDTT",
  ".TDDDDDT.",
  "TTTTTTTTT",
  ".T.T.T.T.",
];

export const eye = [
  "...LLLLL...",
  ".LLDDDDDLL.",
  "LLDDLLLDDLL",
  "LDLLLKLLLDL",
  "LLDDLLLDDLL",
  ".LLDDDDDLL.",
  "...LLLLL...",
];

export const target = [
  "...LLLLL...",
  ".LLDDDDDLL.",
  "LLDDMMMDDLL",
  "LDMDLKLMDML",
  "LLDDMMMDDLL",
  ".LLDDDDDLL.",
  "...LLLLL...",
];

export const mail = [
  "LLLLLLLLLLL",
  "LLDDDDDDDLL",
  "LDLDDDDDLDL",
  "LDDLDDDLDDL",
  "LDDDLKLDDDL",
  "LDDDDDDDDDL",
  "LLLLLLLLLLL",
];

export const pin = [
  "..LLLLL..",
  ".LLDDDLL.",
  "LLDDKDDLL",
  "LLDDDDDLL",
  ".LLDDDLL.",
  "..LLLLL..",
  "...LLL...",
  "....L....",
];

export const users = [
  "..LLL..LL..",
  ".LDDDL.DDL.",
  ".LDDDL.DDL.",
  "..LLL..LL..",
  ".LLLLLLLLL.",
  "LDDDDLDDDDL",
  "LDDDDLDDDDL",
  "LLLLLLLLLLL",
];

/** The mascot holding a waving flag. */
export function Mascot({ size = 10, className = "" }: { size?: number; className?: string }) {
  return (
    <div className={`relative inline-block ${className}`} style={{ width: 30 * size, height: 26 * size }}>
      <div className="wave absolute" style={{ left: 17 * size, top: 0 }}>
        <Pixel map={flag} size={size} colorfulDots={false} />
      </div>
      <div className="absolute" style={{ left: 0, top: 5 * size }}>
        <Pixel map={robot} size={size} title="CYSHIELD pixel robot mascot" colorfulDots={false} />
      </div>
    </div>
  );
}

/** Stepped pixel mountain silhouette for section bottoms. */
export function PixelMountains({ className = "" }: { className?: string }) {
  const heights = [6, 7, 9, 11, 10, 8, 9, 12, 14, 13, 11, 9, 8, 10, 12, 15, 13, 10, 8, 7, 9, 11, 10, 8, 6, 7, 9, 8, 6, 5, 7, 9, 12, 10, 8, 7];
  const max = 16;
  return (
    <svg viewBox={`0 0 ${heights.length} ${max}`} preserveAspectRatio="none" className={`pixelated w-full ${className}`} aria-hidden>
      {heights.map((h, i) => (
        <rect key={i} x={i} y={max - h} width={1.02} height={h} fill="#0b221b" />
      ))}
      {heights.map((h, i) => (
        <rect key={`t${i}`} x={i} y={max - h} width={1.02} height={0.5} fill="#1c4a3a" />
      ))}
    </svg>
  );
}
