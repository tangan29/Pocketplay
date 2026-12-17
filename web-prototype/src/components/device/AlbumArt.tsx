import type { ArtVariant } from '@/types/player';

interface AlbumArtProps {
  variant: ArtVariant;
  accentHex: string;
  bgHex: string;
  size?: number;
  className?: string;
  spinning?: boolean;
}

export function AlbumArt({
  variant,
  accentHex,
  bgHex,
  size = 112,
  className = '',
  spinning = false,
}: AlbumArtProps) {
  return (
    <div
      style={{ width: size, height: size, backgroundColor: bgHex }}
      className={`relative shrink-0 overflow-hidden rounded-md border border-black/15 ${className}`}
    >
      <svg viewBox="0 0 120 120" className="w-full h-full block" aria-hidden="true">
        <rect width="120" height="120" fill={bgHex} />

        {variant === 'bauhaus-sun' && (
          <>
            <circle cx="60" cy="64" r="34" fill={accentHex} />
            <rect x="0" y="68" width="120" height="52" fill="#171412" opacity="0.88" />
            <line x1="12" y1="76" x2="108" y2="76" stroke="#F4EFE6" strokeWidth="1.5" opacity="0.55" />
            <line x1="12" y1="84" x2="88" y2="84" stroke={accentHex} strokeWidth="2" />
            <circle cx="88" cy="28" r="7" fill="#F4EFE6" opacity="0.85" />
          </>
        )}

        {variant === 'blue-note' && (
          <>
            <rect x="14" y="14" width="44" height="92" fill={accentHex} opacity="0.85" />
            <rect x="64" y="14" width="42" height="42" fill="#F4EFE6" opacity="0.18" />
            <circle cx="85" cy="84" r="21" fill="none" stroke="#F4EFE6" strokeWidth="3" opacity="0.85" />
            <circle cx="85" cy="84" r="7" fill={accentHex} />
            <line x1="14" y1="56" x2="106" y2="56" stroke="#F4EFE6" strokeWidth="1" opacity="0.4" />
          </>
        )}

        {variant === 'tape-reel' && (
          <>
            <rect x="12" y="24" width="96" height="72" rx="6" fill="#2A2620" stroke="#F4EFE6" strokeOpacity="0.25" />
            <g className={spinning ? 'origin-[39px_56px] animate-spin' : ''} style={{ animationDuration: '6s' }}>
              <circle cx="39" cy="56" r="16" fill="#141210" stroke={accentHex} strokeWidth="2.5" />
              <circle cx="39" cy="56" r="4" fill="#F4EFE6" />
              <line x1="39" y1="42" x2="39" y2="48" stroke="#F4EFE6" strokeWidth="2" />
              <line x1="39" y1="64" x2="39" y2="70" stroke="#F4EFE6" strokeWidth="2" />
            </g>
            <g className={spinning ? 'origin-[81px_56px] animate-spin' : ''} style={{ animationDuration: '6s' }}>
              <circle cx="81" cy="56" r="16" fill="#141210" stroke={accentHex} strokeWidth="2.5" />
              <circle cx="81" cy="56" r="4" fill="#F4EFE6" />
              <line x1="67" y1="56" x2="73" y2="56" stroke="#F4EFE6" strokeWidth="2" />
              <line x1="89" y1="56" x2="95" y2="56" stroke="#F4EFE6" strokeWidth="2" />
            </g>
            <rect x="46" y="76" width="28" height="10" rx="2" fill={accentHex} opacity="0.9" />
          </>
        )}

        {variant === 'amber-grid' && (
          <>
            {[20, 40, 60, 80, 100].map((pos) => (
              <g key={pos}>
                <line x1={pos} y1="12" x2={pos} y2="108" stroke="#F4EFE6" strokeOpacity="0.12" strokeWidth="1" />
                <line x1="12" y1={pos} x2="108" y2={pos} stroke="#F4EFE6" strokeOpacity="0.12" strokeWidth="1" />
              </g>
            ))}
            <rect x="24" y="24" width="32" height="32" fill={accentHex} />
            <rect x="64" y="64" width="32" height="32" fill="#F4EFE6" opacity="0.82" />
            <circle cx="80" cy="40" r="14" fill="none" stroke={accentHex} strokeWidth="3" />
          </>
        )}

        {variant === 'slate-wave' && (
          <>
            <path d="M10 74 Q32 34 60 64 T110 48" fill="none" stroke={accentHex} strokeWidth="4" />
            <path d="M10 86 Q32 46 60 76 T110 60" fill="none" stroke="#F4EFE6" strokeOpacity="0.55" strokeWidth="2" />
            <path d="M10 62 Q32 22 60 52 T110 36" fill="none" stroke="#F4EFE6" strokeOpacity="0.25" strokeWidth="1.5" />
            <circle cx="94" cy="24" r="6" fill={accentHex} />
          </>
        )}

        {variant === 'vinyl-rings' && (
          <>
            <g className={spinning ? 'origin-center animate-spin' : ''} style={{ animationDuration: '8s' }}>
              <circle cx="60" cy="60" r="44" fill="#121110" stroke="#F4EFE6" strokeOpacity="0.2" strokeWidth="1.5" />
              <circle cx="60" cy="60" r="35" fill="none" stroke="#F4EFE6" strokeOpacity="0.12" strokeWidth="1" />
              <circle cx="60" cy="60" r="27" fill="none" stroke="#F4EFE6" strokeOpacity="0.12" strokeWidth="1" />
              <circle cx="60" cy="60" r="16" fill={accentHex} />
              <circle cx="60" cy="60" r="4" fill="#F4EFE6" />
              <line x1="60" y1="18" x2="60" y2="26" stroke="#F4EFE6" strokeOpacity="0.45" strokeWidth="1.5" />
            </g>
          </>
        )}
      </svg>
    </div>
  );
}
