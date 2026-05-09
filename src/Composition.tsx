import React from 'react';
import { AbsoluteFill, useCurrentFrame, interpolate } from 'remotion';

const W = 1080;
const H = 1920;

// ── LIGHT RAYS ──────────────────────────────────────────────────────────────

const RAY_ANGLES  = [-52, -40, -28, -16, -5, 5, 16, 28, 40, 52];
const RAY_HALF_W  = [4.5, 5.5, 3.5, 6.5, 4,  4, 6.5, 3.5, 5.5, 4.5];
const RAY_BASE_OP = [0.08, 0.13, 0.07, 0.15, 0.10, 0.10, 0.15, 0.07, 0.13, 0.08];

const LightRays: React.FC<{ frame: number; opacity: number }> = ({ frame, opacity }) => {
  const srcX = W / 2;
  const srcY = -40;
  const dist  = 3400;
  return (
    <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
      viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
      <defs>
        <linearGradient id="rayFade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%"   stopColor="white" />
          <stop offset="52%"  stopColor="white" stopOpacity="0.6" />
          <stop offset="100%" stopColor="white" stopOpacity="0" />
        </linearGradient>
        <mask id="rayMask">
          <rect x="0" y="0" width={W} height={H} fill="url(#rayFade)" />
        </mask>
      </defs>
      <g mask="url(#rayMask)" opacity={opacity}>
        {RAY_ANGLES.map((angle, i) => {
          const breathe = Math.sin(frame * 0.024 + i * 0.71) * 0.25 + 0.75;
          const r1 = ((angle - RAY_HALF_W[i]) * Math.PI) / 180;
          const r2 = ((angle + RAY_HALF_W[i]) * Math.PI) / 180;
          return (
            <polygon key={i}
              points={`${srcX},${srcY} ${srcX + Math.sin(r1) * dist},${srcY + Math.cos(r1) * dist} ${srcX + Math.sin(r2) * dist},${srcY + Math.cos(r2) * dist}`}
              fill="#F0C060" opacity={RAY_BASE_OP[i] * breathe} />
          );
        })}
      </g>
    </svg>
  );
};

// ── RISING EMBERS ────────────────────────────────────────────────────────────

const EMBER_DEFS = Array.from({ length: 48 }, (_, i) => {
  const seed = (i + 1) * 2.3999;
  const s = (n: number) => Math.abs(Math.sin(seed * n));
  return {
    x0:     50 + s(1.0) * 980,
    period: 250 + Math.round(s(2.3) * 370),
    offset: Math.round(s(3.7) * 580),
    drift:  Math.sin(seed * 4.1) * 28,
    size:   1.8 + s(5.2) * 3.5,
    alpha:  0.5 + s(6.8) * 0.5,
    gold:   s(7.5) > 0.4,
  };
});

const RisingEmbers: React.FC<{ frame: number; opacity: number }> = ({ frame, opacity }) => (
  <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
    {EMBER_DEFS.map((p, i) => {
      const t  = (frame + p.offset) % p.period;
      const tN = t / p.period;
      const y  = H * (1 - tN) - p.size;
      const x  = p.x0 + Math.sin(t * 0.045 + p.x0 * 0.012) * p.drift;
      const fi = tN < 0.12 ? tN / 0.12 : 1;
      const fo = tN > 0.88 ? (1 - tN) / 0.12 : 1;
      const alpha = fi * fo * p.alpha * opacity;
      if (alpha < 0.01) return null;
      const color = p.gold ? '#F0C060' : '#FFD88A';
      return (
        <div key={i} style={{
          position: 'absolute', left: x, top: y,
          width: p.size, height: p.size,
          borderRadius: '50%',
          backgroundColor: color,
          opacity: alpha,
          boxShadow: `0 0 ${p.size * 2.5}px ${color}`,
        }} />
      );
    })}
  </div>
);

// ── WHEAT FIELD ──────────────────────────────────────────────────────────────
//   30 stalks distributed across the full screen width (≈ 1040 px spread)
//   Each stalk: quadratic Bézier curve + elliptical grain head + awns (bristles)
//   Back-to-front depth ordering: shorter = dimmer = further away

const FIELD_DEFS = (() => {
  const COUNT = 30;
  const arr = Array.from({ length: COUNT }, (_, i) => {
    const seed = (i + 1) * 2.618;
    const s = (n: number) => Math.abs(Math.sin(seed * n));

    // x base: evenly spread from 20 → 1060, with slight jitter
    const base = 20 + (i / (COUNT - 1)) * 1040;
    const x0   = Math.max(14, Math.min(1066, base + (Math.sin(seed * 5.3) - 0.5) * 44));

    // Height 640 – 1100 px
    const height = 640 + s(2.1) * 460;

    // Natural outward lean (edges lean outward) + individual randomness
    const centerOff = (x0 - W / 2) / (W / 2);   // –1 to +1
    const leanX = centerOff * 65 + (Math.sin(seed * 3.3) - 0.5) * 58;

    // Wind sway parameters
    const swayAmp   = 10 + s(4.7) * 22;
    const swaySpeed = 0.014 + s(5.1) * 0.022;
    const swayPhase = s(6.3) * Math.PI * 2;

    // Depth factor: 0 = far background, 1 = close foreground
    const depthT = (height - 640) / 460;

    return {
      x0, height, leanX,
      swayAmp, swaySpeed, swayPhase,
      sw:       1.7 + depthT * 2.2,   // stroke width (px)
      elemOp:   0.42 + depthT * 0.58, // element opacity
      headRx:   6   + depthT * 7,     // grain head half-width
      headRy:   20  + depthT * 22,    // grain head half-height
      awnLen:   7   + depthT * 10,    // awn length (px)
      depthT,
    };
  });
  return arr.sort((a, b) => a.depthT - b.depthT); // paint far stalks first
})();

const AWN_T = [0.12, 0.30, 0.50, 0.70, 0.88]; // relative positions along grain head

const WheatField: React.FC<{ frame: number; glowSize: number }> = ({ frame, glowSize }) => (
  <svg
    style={{
      position: 'absolute', inset: 0, width: '100%', height: '100%',
      filter: `drop-shadow(0 0 ${glowSize * 0.45}px #F0C060) drop-shadow(0 0 ${glowSize * 0.9}px rgba(240,192,96,0.38))`,
    }}
    viewBox={`0 0 ${W} ${H}`}
    preserveAspectRatio="none"
  >
    <defs>
      {/* Stem: dark brown at ground → rich gold at tip */}
      <linearGradient id="fSG" x1="0" y1={H} x2="0" y2="350" gradientUnits="userSpaceOnUse">
        <stop offset="0%"   stopColor="#2E1E04" />
        <stop offset="28%"  stopColor="#7A5410" />
        <stop offset="70%"  stopColor="#C9921E" />
        <stop offset="100%" stopColor="#F2CC60" />
      </linearGradient>
      {/* Grain head: bright cream-gold highlight → warm gold → amber edge */}
      <radialGradient id="fHG" cx="50%" cy="28%" r="62%">
        <stop offset="0%"   stopColor="#FFF4B0" />
        <stop offset="52%"  stopColor="#F0C060" />
        <stop offset="100%" stopColor="#A87018" />
      </radialGradient>
    </defs>

    {FIELD_DEFS.map((p, i) => {
      // ── Animated sway ──
      const sway = Math.sin(frame * p.swaySpeed + p.swayPhase) * p.swayAmp;

      // ── Stalk endpoints & bezier control point ──
      const tipX = p.x0 + p.leanX + sway;
      const tipY = H - p.height;
      const cpX  = p.x0 + (p.leanX + sway) * 0.48;   // control point pulls tip
      const cpY  = H - p.height * 0.60;

      // ── Tangent at tip (cp → tip), normalized ──
      const tanX   = tipX - cpX;
      const tanY   = tipY - cpY;
      const tanLen = Math.sqrt(tanX * tanX + tanY * tanY) || 1;
      const ntX    = tanX / tanLen;
      const ntY    = tanY / tanLen;

      // ── Perpendicular to stalk (for awns) ──
      const perpX = -ntY;
      const perpY =  ntX;

      // ── Head angle (degrees from vertical, for SVG rotate) ──
      const headAngle = Math.atan2(ntX, -ntY) * (180 / Math.PI);

      // ── Grain head center: one headRy beyond stalk tip ──
      const hcX = tipX + ntX * p.headRy;
      const hcY = tipY + ntY * p.headRy;

      return (
        <g key={i} opacity={p.elemOp}>
          {/* Curved stalk */}
          <path
            d={`M ${p.x0},${H} Q ${cpX},${cpY} ${tipX},${tipY}`}
            fill="none"
            stroke="url(#fSG)"
            strokeWidth={p.sw}
            strokeLinecap="round"
          />

          {/* Grain head ellipse */}
          <ellipse
            cx={hcX} cy={hcY}
            rx={p.headRx} ry={p.headRy}
            fill="url(#fHG)"
            transform={`rotate(${headAngle}, ${hcX}, ${hcY})`}
          />

          {/* Awns (bristles on each side of the grain head) */}
          {AWN_T.map((t, j) => {
            const ax = hcX + ntX * p.headRy * (2 * t - 1);
            const ay = hcY + ntY * p.headRy * (2 * t - 1);
            return (
              <React.Fragment key={j}>
                <line x1={ax} y1={ay}
                  x2={ax + perpX * p.awnLen} y2={ay + perpY * p.awnLen}
                  stroke="#FFF0A0" strokeWidth={0.72} strokeLinecap="round" opacity={0.68} />
                <line x1={ax} y1={ay}
                  x2={ax - perpX * p.awnLen} y2={ay - perpY * p.awnLen}
                  stroke="#FFF0A0" strokeWidth={0.72} strokeLinecap="round" opacity={0.68} />
              </React.Fragment>
            );
          })}
        </g>
      );
    })}
  </svg>
);

// ── PHRASES ──────────────────────────────────────────────────────────────────

interface PhraseConfig {
  text: string;
  start: number;
  end: number;
  fontSize: number;
  color: string;
  fontWeight: number;
}

const PHRASES: PhraseConfig[] = [
  { text: 'Il y a des moments dans une vie…',           start: 240, end: 330, fontSize: 52, color: '#FFFFFF', fontWeight: 400 },
  { text: '…que Dieu choisit lui-même.',           start: 330, end: 420, fontSize: 52, color: '#FFFFFF', fontWeight: 400 },
  { text: "Des instants qu'on n'oublie jamais.",   start: 420, end: 510, fontSize: 52, color: '#FFFFFF', fontWeight: 400 },
  { text: 'Quelque chose se prépare.',             start: 510, end: 600, fontSize: 64, color: '#F0C060', fontWeight: 700 },
  { text: 'Et cette fois… tu ne peux pas manquer ça.', start: 600, end: 660, fontSize: 52, color: '#FFFFFF', fontWeight: 400 },
];

const Phrase: React.FC<{ cfg: PhraseConfig; frame: number }> = ({ cfg, frame }) => {
  if (frame < cfg.start || frame >= cfg.end) return null;
  const opacity =
    frame < cfg.start + 20 ? interpolate(frame, [cfg.start, cfg.start + 20], [0, 1])
    : frame > cfg.end - 20  ? interpolate(frame, [cfg.end - 20, cfg.end],    [1, 0])
    : 1;
  const ty =
    frame < cfg.start + 20 ? interpolate(frame, [cfg.start, cfg.start + 20], [20, 0]) : 0;
  return (
    <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 80px' }}>
      <p style={{
        color: cfg.color, fontSize: cfg.fontSize, fontWeight: cfg.fontWeight,
        fontFamily: 'Georgia, "Times New Roman", serif',
        textAlign: 'center', letterSpacing: '0.05em', lineHeight: 1.55, margin: 0,
        opacity, transform: `translateY(${ty}px)`,
        textShadow: cfg.color === '#F0C060'
          ? '0 0 40px rgba(240,192,96,0.7), 0 0 80px rgba(240,192,96,0.35)'
          : '0 0 30px rgba(255,255,255,0.25)',
      }}>
        {cfg.text}
      </p>
    </AbsoluteFill>
  );
};

// ── DATE SECTION ─────────────────────────────────────────────────────────────

const DateSection: React.FC<{ frame: number }> = ({ frame }) => {
  const op = (s: number) =>
    frame < s ? 0 : interpolate(frame, [s, s + 20], [0, 1], { extrapolateRight: 'clamp' });
  const ty = (s: number) =>
    frame < s ? 20 : interpolate(frame, [s, s + 20], [20, 0], { extrapolateRight: 'clamp' });
  const base: React.CSSProperties = { margin: 0, fontFamily: 'Georgia, "Times New Roman", serif', textAlign: 'center' };
  return (
    <AbsoluteFill style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 28 }}>
      <p style={{ ...base, fontSize: 80, fontWeight: 700, color: '#F0C060',
        letterSpacing: '0.05em',
        textShadow: '0 0 50px rgba(240,192,96,0.9), 0 0 100px rgba(240,192,96,0.4)',
        opacity: op(690), transform: `translateY(${ty(690)}px)` }}>
        12 &middot; 13 &middot; 14 &middot; 15 &middot; 16
      </p>
      <p style={{ ...base, fontSize: 48, fontWeight: 400, color: '#FFFFFF',
        letterSpacing: '0.3em',
        opacity: op(705), transform: `translateY(${ty(705)}px)` }}>
        AO&Ucirc;T 2026
      </p>
      <p style={{ ...base, fontSize: 28, fontWeight: 400, color: 'rgba(255,255,255,0.5)',
        letterSpacing: '0.15em',
        opacity: op(720), transform: `translateY(${ty(720)}px)` }}>
        Abobo &middot; Abidjan
      </p>
    </AbsoluteFill>
  );
};

// ── MAIN COMPOSITION ─────────────────────────────────────────────────────────

export const MyComposition: React.FC = () => {
  const frame = useCurrentFrame();

  // — Wheat field opacity timeline —
  const fieldOpacity =
    frame < 90  ? 0
    : frame < 240 ? interpolate(frame, [90, 240], [0, 1])
    : frame < 660 ? 0.35
    : frame < 690 ? interpolate(frame, [660, 690], [0.35, 1])
    : frame < 840 ? 1
    : interpolate(frame, [840, 900], [1, 0], { extrapolateRight: 'clamp' });

  // Subtle scale-from-bottom entrance (97% → 100%)
  const fieldScale =
    frame >= 90 && frame < 240 ? interpolate(frame, [90, 240], [0.97, 1]) : 1;

  // — Breathing glow —
  const breathe  = Math.sin(frame * 0.06) * 0.5 + 0.5;
  const glowSize = frame >= 690 ? 28 + breathe * 24 : 15 + breathe * 15;

  // — Light rays opacity —
  const raysOpacity =
    frame < 90  ? 0
    : frame < 200 ? interpolate(frame, [90, 200], [0, 1])
    : frame < 840 ? 1
    : interpolate(frame, [840, 900], [1, 0], { extrapolateRight: 'clamp' });

  // — Embers opacity —
  const embersOpacity =
    frame < 90  ? 0
    : frame < 180 ? interpolate(frame, [90, 180], [0, 1])
    : frame < 840 ? 1
    : interpolate(frame, [840, 900], [1, 0], { extrapolateRight: 'clamp' });

  // — White flash (660–690) —
  const flash = frame >= 660 && frame < 690
    ? interpolate(frame, [660, 675, 690], [0, 0.85, 0])
    : 0;

  // — Final fade to black —
  const finalFade = frame >= 840
    ? interpolate(frame, [840, 900], [0, 1], { extrapolateRight: 'clamp' })
    : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: '#020818', overflow: 'hidden' }}>

      {/* ── Vignette ── */}
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 1,
        background: 'radial-gradient(ellipse at 50% 50%, transparent 18%, rgba(2,8,24,0.50) 66%, rgba(2,8,24,0.92) 100%)',
      }} />

      {/* ── Golden light rays from top ── */}
      <div style={{ position: 'absolute', inset: 0, zIndex: 2 }}>
        <LightRays frame={frame} opacity={raysOpacity} />
      </div>

      {/* ── Rising golden embers ── */}
      <div style={{ position: 'absolute', inset: 0, zIndex: 3 }}>
        <RisingEmbers frame={frame} opacity={embersOpacity} />
      </div>

      {/* ── Wheat field — full-width, grows from bottom ── */}
      <div style={{
        position: 'absolute', inset: 0, zIndex: 4,
        opacity: fieldOpacity,
        transform: `scale(${fieldScale})`,
        transformOrigin: 'bottom center',
      }}>
        <WheatField frame={frame} glowSize={glowSize} />
      </div>

      {/* ── Text phrases ── */}
      <div style={{ position: 'absolute', inset: 0, zIndex: 5 }}>
        {PHRASES.map((p, i) => <Phrase key={i} cfg={p} frame={frame} />)}
      </div>

      {/* ── Date section (scene 4) ── */}
      {frame >= 690 && (
        <div style={{ position: 'absolute', inset: 0, zIndex: 6 }}>
          <DateSection frame={frame} />
        </div>
      )}

      {/* ── Hashtag (scene 5) ── */}
      {frame >= 840 && (
        <div style={{ position: 'absolute', bottom: 110, left: 0, right: 0, display: 'flex', justifyContent: 'center', zIndex: 7 }}>
          <p style={{
            color: 'rgba(255,255,255,0.7)', fontSize: 32, fontStyle: 'italic',
            fontFamily: 'Georgia, serif', letterSpacing: '0.05em', margin: 0,
            opacity: interpolate(frame, [840, 870], [0, 1], { extrapolateRight: 'clamp' }),
          }}>
            #LaSaisondAbondance
          </p>
        </div>
      )}

      {/* ── Flash lumineux ── */}
      {flash > 0 && (
        <div style={{ position: 'absolute', inset: 0, backgroundColor: '#FFF8E0', opacity: flash, zIndex: 15 }} />
      )}

      {/* ── Final fade to black ── */}
      <div style={{
        position: 'absolute', inset: 0, backgroundColor: '#000000',
        opacity: finalFade, pointerEvents: 'none', zIndex: 20,
      }} />

    </AbsoluteFill>
  );
};
