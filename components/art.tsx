type ArtProps = { kind: string; accent?: string; className?: string };

const INK = "#0b0b0b";
const PAPER = "#ffffff";

function Shapes({ kind, accent = "#d8ff3e" }: { kind: string; accent?: string }) {
  const stroke = { stroke: INK, strokeWidth: 5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

  switch (kind) {
    case "headphones":
      return (
        <g>
          <path d="M52 138V118a68 68 0 0 1 136 0v20" fill="none" stroke={INK} strokeWidth={16} strokeLinecap="round" />
          <rect x="34" y="126" width="40" height="74" rx="20" fill={PAPER} {...stroke} />
          <rect x="166" y="126" width="40" height="74" rx="20" fill={PAPER} {...stroke} />
          <circle cx="54" cy="163" r="11" fill={accent} />
          <circle cx="186" cy="163" r="11" fill={accent} />
          <path d="M52 118a68 68 0 0 1 136 0" fill="none" stroke={PAPER} strokeWidth={4} strokeLinecap="round" opacity={0.5} />
        </g>
      );
    case "earbuds":
      return (
        <g>
          <rect x="66" y="150" width="108" height="58" rx="18" fill={PAPER} {...stroke} />
          <path d="M90 168h60" stroke={accent} strokeWidth={6} strokeLinecap="round" />
          <circle cx="94" cy="96" r="24" fill={PAPER} {...stroke} />
          <circle cx="146" cy="96" r="24" fill={PAPER} {...stroke} />
          <path d="M84 116v22M156 116v22" stroke={INK} strokeWidth={14} strokeLinecap="round" />
          <circle cx="94" cy="96" r="8" fill={accent} />
          <circle cx="146" cy="96" r="8" fill={accent} />
        </g>
      );
    case "speaker":
      return (
        <g>
          <rect x="62" y="42" width="116" height="156" rx="14" fill={INK} />
          <circle cx="120" cy="92" r="30" fill={accent} stroke={INK} strokeWidth={5} />
          <circle cx="120" cy="92" r="11" fill={INK} />
          <circle cx="120" cy="156" r="20" fill={PAPER} stroke={INK} strokeWidth={5} />
          <circle cx="120" cy="156" r="7" fill={accent} />
          <path d="M84 216h72" stroke={INK} strokeWidth={8} strokeLinecap="round" />
        </g>
      );
    case "keyboard":
      return (
        <g>
          <rect x="26" y="82" width="188" height="80" rx="10" fill={INK} />
          {[0, 1, 2].map((row) =>
            [0, 1, 2, 3, 4, 5, 6, 7].map((col) => (
              <rect
                key={`${row}-${col}`}
                x={40 + col * 20}
                y={96 + row * 20}
                width={15}
                height={14}
                rx={3}
                fill={row === 0 && col === 6 ? accent : PAPER}
                opacity={row === 2 && col > 4 ? 0.35 : 1}
              />
            ))
          )}
          <path d="M26 182h188" stroke={INK} strokeWidth={6} strokeLinecap="round" />
        </g>
      );
    case "mouse":
      return (
        <g>
          <path d="M120 44c34 0 56 30 56 68s-22 84-56 84-56-46-56-84 22-68 56-68Z" fill={PAPER} {...stroke} />
          <path d="M120 44v50" stroke={INK} strokeWidth={5} />
          <rect x="112" y="62" width="16" height="30" rx="8" fill={accent} stroke={INK} strokeWidth={4} />
          <path d="M120 128v34" stroke={INK} strokeWidth={4} strokeDasharray="6 8" opacity={0.5} />
        </g>
      );
    case "mat":
      return (
        <g>
          <rect x="30" y="66" width="180" height="110" rx="8" fill={accent} stroke={INK} strokeWidth={5} />
          <rect x="46" y="82" width="148" height="78" rx="4" fill="none" stroke={INK} strokeWidth={3} strokeDasharray="8 7" opacity={0.55} />
          <path d="M30 176h180" stroke={INK} strokeWidth={3} opacity={0.3} />
        </g>
      );
    case "mic":
      return (
        <g>
          <rect x="92" y="34" width="56" height="96" rx="28" fill={INK} />
          <path d="M104 60h32M104 78h32M104 96h32" stroke={accent} strokeWidth={5} strokeLinecap="round" />
          <path d="M68 118a52 52 0 0 0 104 0" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
          <path d="M120 170v26" stroke={INK} strokeWidth={7} strokeLinecap="round" />
          <path d="M86 214h68" stroke={INK} strokeWidth={9} strokeLinecap="round" />
        </g>
      );
    case "watch":
      return (
        <g>
          <rect x="98" y="18" width="44" height="52" rx="10" fill={accent} stroke={INK} strokeWidth={5} />
          <rect x="98" y="170" width="44" height="52" rx="10" fill={accent} stroke={INK} strokeWidth={5} />
          <rect x="72" y="62" width="96" height="116" rx="26" fill={INK} />
          <rect x="84" y="76" width="72" height="88" rx="16" fill={PAPER} />
          <path d="M120 96v18l14 10" stroke={INK} strokeWidth={6} strokeLinecap="round" />
          <circle cx="120" cy="118" r="4" fill={accent} />
        </g>
      );
    case "band":
      return (
        <g>
          <rect x="104" y="22" width="32" height="66" rx="12" fill={INK} />
          <rect x="104" y="152" width="32" height="66" rx="12" fill={INK} />
          <rect x="96" y="76" width="48" height="88" rx="20" fill={accent} stroke={INK} strokeWidth={5} />
          <path d="M120 106v18" stroke={INK} strokeWidth={6} strokeLinecap="round" />
        </g>
      );
    case "charger":
      return (
        <g>
          <rect x="62" y="74" width="116" height="92" rx="14" fill={PAPER} {...stroke} />
          <rect x="86" y="140" width="26" height="10" rx="4" fill={INK} />
          <rect x="126" y="140" width="26" height="10" rx="4" fill={INK} />
          <circle cx="120" cy="110" r="12" fill={accent} stroke={INK} strokeWidth={4} />
          <path d="M100 74V52M140 74V52" stroke={INK} strokeWidth={8} strokeLinecap="round" />
        </g>
      );
    case "hub":
      return (
        <g>
          <rect x="28" y="96" width="184" height="58" rx="10" fill={INK} />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={48 + i * 22} y="116" width={14} height={18} rx={3} fill={PAPER} />
          ))}
          <rect x="152" y="114" width="42" height="22" rx="4" fill={accent} />
          <path d="M120 154v34" stroke={INK} strokeWidth={8} strokeLinecap="round" />
          <path d="M120 188h40" stroke={INK} strokeWidth={8} strokeLinecap="round" />
        </g>
      );
    case "cable":
      return (
        <g>
          <path d="M52 78c40 0 34 84 70 84s34-84 70-84" fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" />
          <rect x="30" y="60" width="30" height="36" rx="8" fill={accent} stroke={INK} strokeWidth={5} />
          <rect x="180" y="60" width="30" height="36" rx="8" fill={accent} stroke={INK} strokeWidth={5} />
        </g>
      );
    default:
      return (
        <g>
          <rect x="60" y="60" width="120" height="120" rx="12" fill={accent} stroke={INK} strokeWidth={5} />
        </g>
      );
  }
}

export function ProductArt({ kind, accent = "#d8ff3e", className }: ArtProps) {
  return (
    <svg viewBox="0 0 240 240" className={className} role="img" aria-label="" focusable="false">
      <ellipse cx="120" cy="212" rx="74" ry="9" fill={INK} opacity={0.09} />
      <Shapes kind={kind} accent={accent} />
    </svg>
  );
}

export function ArtBlock({
  kind,
  accent = "#d8ff3e",
  className = "",
  ratio = "aspect-square",
}: ArtProps & { ratio?: string }) {
  return (
    <div
      className={`relative overflow-hidden ${ratio} ${className}`}
      style={{ background: `linear-gradient(150deg, ${accent}22 0%, ${accent}55 100%)` }}
    >
      <div className="grid-bg absolute inset-0 opacity-40" aria-hidden="true" />
      <ProductArt kind={kind} accent={accent} className="pcard-art relative z-10 h-full w-full p-6" />
    </div>
  );
}
