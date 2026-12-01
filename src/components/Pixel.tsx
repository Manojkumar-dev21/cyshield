// Tiny pixel-art renderer: each string row is a line of pixels, each char maps to a colour.
const palette: Record<string, string> = {
  W: "#e9efe9", // white armour
  S: "#b7c2bd", // light grey shade
  G: "#6c7a75", // mid grey
  D: "#24302c", // dark
  K: "#07100d", // black visor
  L: "#a6f22e", // lime
  M: "#6f9e22", // lime shade
  T: "#2ee6b5", // mint
  B: "#8a5a2b", // brown pole
};

export function Pixel({
  map,
  size = 6,
  className = "",
  title,
}: {
  map: string[];
  size?: number;
  className?: string;
  title?: string;
}) {
  const w = Math.max(...map.map((r) => r.length));
  const h = map.length;
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      width={w * size}
      height={h * size}
      className={`pixelated ${className}`}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      {map.flatMap((row, y) =>
        [...row].map((c, x) =>
          palette[c] ? <rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} fill={palette[c]} /> : null,
        ),
      )}
    </svg>
  );
}

/* ---------- Sprites (original pixel art) ---------- */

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

/** The mascot holding a waving flag. */
export function Mascot({ size = 10, className = "" }: { size?: number; className?: string }) {
  return (
    <div className={`relative inline-block ${className}`} style={{ width: 30 * size, height: 26 * size }}>
      <div className="wave absolute" style={{ left: 17 * size, top: 0 }}>
        <Pixel map={flag} size={size} />
      </div>
      <div className="absolute" style={{ left: 0, top: 5 * size }}>
        <Pixel map={robot} size={size} title="CYSHIELD pixel robot mascot" />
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
