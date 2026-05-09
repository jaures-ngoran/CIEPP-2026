import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  Video,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';

const COLOR_GRADE = 'contrast(1.08) saturate(1.15) brightness(0.95)';

const videoStyle: React.CSSProperties = {
  width: '100%',
  height: '100%',
  objectFit: 'cover',
  filter: COLOR_GRADE,
};

export const VideoMontage: React.FC = () => {
  const frame = useCurrentFrame();

  // ── Opacités cross-dissolve des clips ──────────────────────────────────────

  const clip1Opacity = interpolate(
    frame,
    [0, 30, 200, 240],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const clip2Opacity = interpolate(
    frame,
    [200, 240, 620, 660],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const clip3Opacity = interpolate(
    frame,
    [620, 660, 1160, 1200],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // Zoom in programmatique sur clip 3
  const clip3Scale = interpolate(
    frame,
    [620, 1200],
    [1.0, 1.08],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const clip4Opacity = interpolate(
    frame,
    [1160, 1200, 1600, 1650],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const clip5Opacity = interpolate(
    frame,
    [1600, 1640, 2200, 2250],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // ── Flash blanc — reveal drone ~frame 1600 ─────────────────────────────────
  const flashOpacity = interpolate(
    frame,
    [1590, 1600, 1620],
    [0, 0.7, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // ── Overlays texte ─────────────────────────────────────────────────────────

  // "Convention Chrétienne 2026" — frames 60–180
  const titleOpacity = interpolate(
    frame,
    [60, 90, 150, 180],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // "La Saison d'Abondance" — frames 1650–1950
  const seasonOpacity = interpolate(
    frame,
    [1650, 1700, 1900, 1950],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // Date et lieu — frames 1950–2100
  const dateOpacity = interpolate(
    frame,
    [1950, 1990, 2060, 2100],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // Hashtag final — frames 2100–2250
  const hashtagOpacity = interpolate(
    frame,
    [2100, 2130],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // ── Fondu final vers le noir — frames 2100–2250 ───────────────────────────
  const finalBlackOpacity = interpolate(
    frame,
    [2100, 2250],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  return (
    <AbsoluteFill style={{ backgroundColor: '#000', overflow: 'hidden' }}>

      {/* ── AUDIO: Piste rythmique tam-tam / percussions africaines ── */}
      <Audio
        src="https://remotion.media/music.mp3"
        volume={(f) =>
          interpolate(f, [0, 60, 1800, 2250], [0, 0.85, 0.85, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          })
        }
      />

      {/* ── AUDIO: Ambiance foule et énergie en fond ── */}
      <Audio
        src="https://remotion.media/whoosh.wav"
        loop
        volume={(f) =>
          interpolate(f, [0, 30, 2100, 2250], [0, 0.2, 0.2, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          })
        }
      />

      {/* ── CLIP 1: Plan pieds / ouverture — frames 0–240 ──────────────────── */}
      {/* Fade from black : opacity 0→1 sur 30 frames, cross-dissolve 200→240  */}
      <div style={{ position: 'absolute', inset: 0, opacity: clip1Opacity }}>
        <Sequence from={0} durationInFrames={250}>
          <Video src={staticFile('clip1.mp4')} style={videoStyle} />
        </Sequence>
      </div>

      {/* ── CLIP 2: Plans serrés danse — frames 200–660 ─────────────────────── */}
      {/* Cross-dissolve 40 frames avec clip 1, playbackRate 1.2x               */}
      <div style={{ position: 'absolute', inset: 0, opacity: clip2Opacity }}>
        <Sequence from={200} durationInFrames={500}>
          <Video
            src={staticFile('clip2.mp4')}
            playbackRate={1.2}
            style={videoStyle}
          />
        </Sequence>
      </div>

      {/* ── CLIP 3: Plan d'ensemble groupe — frames 620–1200 ────────────────── */}
      {/* Cut sec sur le temps fort + zoom in 1.0→1.08 sur 580 frames           */}
      <div style={{
        position: 'absolute',
        inset: 0,
        opacity: clip3Opacity,
        transform: `scale(${clip3Scale})`,
        transformOrigin: 'center center',
      }}>
        <Sequence from={620} durationInFrames={620}>
          <Video src={staticFile('clip3.mp4')} style={videoStyle} />
        </Sequence>
      </div>

      {/* ── CLIP 4: Transition formation — frames 1160–1650 ─────────────────── */}
      {/* Cross-dissolve 40 frames avec clip 3                                   */}
      <div style={{ position: 'absolute', inset: 0, opacity: clip4Opacity }}>
        <Sequence from={1160} durationInFrames={530}>
          <Video src={staticFile('clip4.mp4')} style={videoStyle} />
        </Sequence>
      </div>

      {/* ── CLIP 5: Vue drone CIEPP — LE MOMENT CLÉ — frames 1600–2100 ──────── */}
      {/* Reveal via flash blanc, playbackRate 0.85x pour ralenti élégant        */}
      <div style={{ position: 'absolute', inset: 0, opacity: clip5Opacity }}>
        <Sequence from={1600} durationInFrames={650}>
          <Video
            src={staticFile('clip5.mp4')}
            playbackRate={0.85}
            style={videoStyle}
          />
        </Sequence>
      </div>

      {/* ── VIGNETTE — radial-gradient noir sur les bords (opacity 0.3) ─────── */}
      <div style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 10,
        background:
          'radial-gradient(ellipse at 50% 50%, transparent 40%, rgba(0,0,0,0.3) 100%)',
      }} />

      {/* ── TEXTE: "Convention Chrétienne 2026" — frames 60–180 ─────────────── */}
      <div style={{
        position: 'absolute',
        bottom: 120,
        left: 0,
        right: 0,
        textAlign: 'center',
        zIndex: 20,
        opacity: titleOpacity,
        pointerEvents: 'none',
      }}>
        <span style={{
          fontFamily: 'Georgia, "Times New Roman", serif',
          fontSize: 38,
          color: 'rgba(255,255,255,0.85)',
          textShadow: '0 2px 20px rgba(0,0,0,0.6)',
        }}>
          Convention Chrétienne 2026
        </span>
      </div>

      {/* ── TEXTE: "La Saison d'Abondance" — frames 1650–1950 ───────────────── */}
      <div style={{
        position: 'absolute',
        bottom: 200,
        left: 0,
        right: 0,
        textAlign: 'center',
        zIndex: 20,
        opacity: seasonOpacity,
        pointerEvents: 'none',
      }}>
        <span style={{
          fontFamily: 'Georgia, "Times New Roman", serif',
          fontSize: 52,
          fontStyle: 'italic',
          color: '#F0C060',
          textShadow: '0 0 40px rgba(240,192,96,0.5)',
        }}>
          La Saison d&rsquo;Abondance
        </span>
      </div>

      {/* ── TEXTE: Date et lieu — frames 1950–2100 ──────────────────────────── */}
      <div style={{
        position: 'absolute',
        bottom: 200,
        left: 0,
        right: 0,
        textAlign: 'center',
        zIndex: 20,
        opacity: dateOpacity,
        pointerEvents: 'none',
      }}>
        <span style={{
          fontFamily: 'Georgia, "Times New Roman", serif',
          fontSize: 30,
          color: 'rgba(255,255,255,0.8)',
          letterSpacing: '0.08em',
        }}>
          12 &ndash; 16 Août 2026 · Abobo · Abidjan
        </span>
      </div>

      {/* ── TEXTE: Hashtag final — frames 2100–2250 ─────────────────────────── */}
      <div style={{
        position: 'absolute',
        bottom: 150,
        left: 0,
        right: 0,
        textAlign: 'center',
        zIndex: 20,
        opacity: hashtagOpacity,
        pointerEvents: 'none',
      }}>
        <span style={{
          fontFamily: 'Georgia, "Times New Roman", serif',
          fontSize: 34,
          fontStyle: 'italic',
          color: 'rgba(255,255,255,0.7)',
        }}>
          #LaSaisondAbondance
        </span>
      </div>

      {/* ── FLASH BLANC — reveal drone clip 5 (~frame 1600) ─────────────────── */}
      <div style={{
        position: 'absolute',
        inset: 0,
        backgroundColor: '#FFFFFF',
        opacity: flashOpacity,
        pointerEvents: 'none',
        zIndex: 30,
      }} />

      {/* ── FONDU FINAL VERS LE NOIR — frames 2100–2250 ─────────────────────── */}
      <div style={{
        position: 'absolute',
        inset: 0,
        backgroundColor: '#000000',
        opacity: finalBlackOpacity,
        pointerEvents: 'none',
        zIndex: 40,
      }} />

    </AbsoluteFill>
  );
};
