import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { getSafeLayout, useStoryTheme } from '../../../theme';

const RAIN_DROPS = Array.from({ length: 48 }, (_, i) => ({
  x: (i * 83 + 19) % 1000,
  y: (i * 127 + 53) % 1000,
  len: 22 + (i % 4) * 12,
  speed: 18 + (i % 5) * 6,
}));

const CLOUDS = Array.from({ length: 12 }, (_, i) => ({
  x: (i * 173 + 40) % 1000,
  y: (i * 149 + 90) % 1000,
  rx: 110 + (i % 4) * 45,
  ry: 46 + (i % 3) * 18,
  speed: 6 + (i % 4) * 3,
}));

/**
 * Scene 1 (0–11s): HOOK — Lightning Strikes LANSA Flight 508 Mid-Storm & Wing Tears Off
 */
export const JulianeLightningAnim: React.FC<{ sceneFrames: number }> = ({ sceneFrames }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const layout = getSafeLayout(width, height);
  const theme = useStoryTheme();

  const p = interpolate(frame, [0, Math.max(sceneFrames, 1)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Immediate lightning strike right at 12% of scene (t ~ 1.2s) for instant scroll-stop!
  const strikeFrame = Math.floor(sceneFrames * 0.14);
  const postStrike = Math.max(0, frame - strikeFrame);
  const struck = frame >= strikeFrame;

  const flashAlpha = struck
    ? interpolate(postStrike, [0, 4, 14], [0.95, 0.55, 0], { extrapolateRight: 'clamp' })
    : 0;
  const shakeX = struck && postStrike < 30 ? Math.sin(postStrike * 3.8) * (1 - postStrike / 30) * 18 : 0;
  const shakeY = struck && postStrike < 30 ? Math.cos(postStrike * 3.1) * (1 - postStrike / 30) * 14 : 0;

  const planeRoll = struck ? interpolate(postStrike, [0, sceneFrames - strikeFrame], [0, -28]) : Math.sin(frame * 0.18) * 3;
  const wingDriftX = struck ? interpolate(postStrike, [0, 80], [0, 260], { extrapolateRight: 'clamp' }) : 0;
  const wingDriftY = struck ? interpolate(postStrike, [0, 80], [0, 190], { extrapolateRight: 'clamp' }) : 0;
  const wingSpin = struck ? postStrike * 4.5 : 0;

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 32%, ${struck ? '#1E293B' : '#0D1E1B'} 0%, #050908 80%)`,
      }}
    >
      <svg
        viewBox="0 0 1000 1000"
        width="100%"
        height="100%"
        preserveAspectRatio="xMidYMid meet"
        style={{ transform: `translate(${shakeX}px, ${shakeY}px)` }}
      >
        <defs>
          <radialGradient id="fireWing" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FEF08A" stopOpacity="1" />
            <stop offset="40%" stopColor="#F97316" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#DC2626" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Dark swirling storm cloud silhouettes */}
        {CLOUDS.slice(0, 7).map((c, i) => (
          <ellipse
            key={i}
            cx={(c.x - frame * 1.6 + 1200) % 1200 - 100}
            cy={180 + (i % 3) * 120}
            rx={c.rx}
            ry={c.ry}
            fill="#142320"
            opacity="0.72"
          />
        ))}

        {/* Driving diagonal storm rain */}
        {RAIN_DROPS.map((r, i) => {
          const ry = (r.y + frame * r.speed) % 1000;
          const rx = (r.x - frame * (r.speed * 0.35) + 1000) % 1000;
          return (
            <line
              key={i}
              x1={rx}
              y1={ry}
              x2={rx - r.len * 0.35}
              y2={ry + r.len}
              stroke="#94A3B8"
              strokeWidth="1.8"
              opacity="0.34"
            />
          );
        })}

        {/* LANSA Flight 508 Airliner */}
        <g transform={`translate(500, 500) rotate(${planeRoll})`}>
          {/* Left Wing (intact) */}
          <polygon points="-24,-10 -245,35 -235,62 -24,30" fill="#94A3B8" stroke="#334155" strokeWidth="3" />
          {/* Left turboprop engines */}
          <rect x="-110" y="6" width="22" height="36" rx="5" fill="#475569" />
          <rect x="-180" y="20" width="20" height="32" rx="5" fill="#475569" />

          {/* Right Wing (rips off in flames on lightning strike!) */}
          <g transform={`translate(${wingDriftX}, ${wingDriftY}) rotate(${wingSpin})`}>
            <polygon points="24,-10 245,35 235,62 24,30" fill="#CBD5E1" stroke={struck ? '#F97316' : '#334155'} strokeWidth="3" />
            <rect x="88" y="6" width="22" height="36" rx="5" fill="#475569" />
          </g>

          {/* Tail & Fuselage */}
          <polygon points="-68,-115 68,-115 24,-90 -24,-90" fill="#64748B" />
          <ellipse cx="0" cy="-15" rx="34" ry="125" fill="#E2E8F0" stroke="#475569" strokeWidth="3.5" />
          <path d="M -22 52 Q 0 68 22 52" fill="none" stroke="#0F172A" strokeWidth="7" strokeLinecap="round" />

          {/* Blazing Wing Fire After Strike */}
          {struck ? (
            <g>
              <circle
                cx="42"
                cy="12"
                r={58 + Math.sin(frame * 2.2) * 14}
                fill="url(#fireWing)"
              />
              <circle cx="28" cy="18" r="24" fill="#FEF9C3" opacity="0.9" />
            </g>
          ) : null}
        </g>

        {/* Jagged Blinding Lightning Bolt Striking Right Wing */}
        {struck && postStrike < 22 ? (
          <g opacity={interpolate(postStrike, [0, 22], [1, 0])}>
            <polyline
              points="640,0 590,150 645,210 565,360 615,410 535,505"
              fill="none"
              stroke="#E0F2FE"
              strokeWidth="12"
              strokeLinejoin="round"
            />
            <polyline
              points="640,0 590,150 645,210 565,360 615,410 535,505"
              fill="none"
              stroke="#38BDF8"
              strokeWidth="22"
              opacity="0.35"
              strokeLinejoin="round"
            />
          </g>
        ) : null}
      </svg>

      {/* Brief White Lightning Flash Overlay */}
      {flashAlpha > 0 ? (
        <AbsoluteFill style={{ backgroundColor: '#F0F9FF', opacity: flashAlpha * 0.55 }} />
      ) : null}

      {/* Top HUD */}
      <div
        style={{
          position: 'absolute',
          left: layout.padX,
          right: layout.padX,
          top: layout.isVertical ? 148 : 102,
          display: 'flex',
          justifyContent: 'space-between',
          gap: 14,
        }}
      >
        <div style={{ flex: 1, padding: '12px 16px', borderRadius: 10, background: theme.bgCard, border: `1px solid ${theme.borderSubtle}` }}>
          <div style={{ fontFamily: theme.fontMono, fontSize: 15, color: theme.textMuted }}>FLIGHT</div>
          <div style={{ fontFamily: theme.fontMono, fontSize: 24, fontWeight: 800, color: '#F8FAFC', marginTop: 2 }}>LANSA 508</div>
        </div>
        <div
          style={{
            flex: 1,
            padding: '12px 16px',
            borderRadius: 10,
            background: struck ? 'rgba(153,27,27,0.65)' : theme.bgCard,
            border: `1px solid ${struck ? '#EF4444' : theme.borderSubtle}`,
          }}
        >
          <div style={{ fontFamily: theme.fontMono, fontSize: 15, color: theme.textMuted }}>STATUS</div>
          <div style={{ fontFamily: theme.fontMono, fontSize: 24, fontWeight: 800, color: struck ? '#FCA5A5' : '#34D399', marginTop: 2 }}>
            {struck ? '⚡ WING SHEARED' : '10,000 FT • STORM'}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/**
 * Scene 2 (11–24s): THE 10,000-FOOT DROP — Strapped to Seat Row Tumbling Into Amazon Canopy
 */
export const JulianeFallAnim: React.FC<{ sceneFrames: number }> = ({ sceneFrames }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const layout = getSafeLayout(width, height);
  const theme = useStoryTheme();

  const p = interpolate(frame, [0, Math.max(sceneFrames, 1)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const altMeters = Math.max(0, Math.round(interpolate(p, [0, 0.9], [3048, 0], { extrapolateRight: 'clamp' })));
  const altFeet = Math.max(0, Math.round(interpolate(p, [0, 0.9], [10000, 0], { extrapolateRight: 'clamp' })));
  const seatSpin = Math.sin(frame * 0.14) * 32 + p * 180;
  const canopyRiseY = interpolate(p, [0.55, 0.96], [1150, 740], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const impactShake = p > 0.88 ? Math.sin(frame * 4.1) * (1 - (p - 0.88) / 0.12) * 16 : 0;

  return (
    <AbsoluteFill
      style={{
        background: 'linear-gradient(180deg, #071210 0%, #0E241E 65%, #071912 100%)',
      }}
    >
      <svg
        viewBox="0 0 1000 1000"
        width="100%"
        height="100%"
        preserveAspectRatio="xMidYMid meet"
        style={{ transform: `translate(${impactShake}px, ${impactShake * 0.7}px)` }}
      >
        {/* Fast upward rushing clouds & wind speed-lines creating visceral falling sensation! */}
        {CLOUDS.map((c, i) => {
          const cy = (c.y - frame * c.speed * 1.9 + 12000) % 1200 - 100;
          return <ellipse key={i} cx={c.x} cy={cy} rx={c.rx} ry={c.ry} fill="#1E3A34" opacity="0.45" />;
        })}

        {RAIN_DROPS.map((r, i) => {
          const ry = (r.y - frame * (r.speed * 1.5) + 20000) % 1000;
          return (
            <line
              key={i}
              x1={r.x}
              y1={ry}
              x2={r.x}
              y2={ry + r.len * 1.8}
              stroke="#6EE7B7"
              strokeWidth="2"
              opacity="0.28"
            />
          );
        })}

        {/* Vertical Altitude Scale Ruler on Right Side */}
        <g transform="translate(880, 220)" opacity="0.8">
          <line x1="0" y1="0" x2="0" y2="540" stroke="#34D399" strokeWidth="3" strokeDasharray="8 8" />
          <circle
            cx="0"
            cy={interpolate(p, [0, 0.9], [0, 540], { extrapolateRight: 'clamp' })}
            r="10"
            fill="#F97316"
            stroke="#FFF7ED"
            strokeWidth="3"
          />
          <text x="-18" y="8" textAnchor="end" fill="#94A3B8" fontFamily="SF Mono, Menlo, monospace" fontSize="18">3,000M</text>
          <text x="-18" y="546" textAnchor="end" fill="#34D399" fontFamily="SF Mono, Menlo, monospace" fontSize="18">CANOPY</text>
        </g>

        {/* Autorotation spin rings showing helicopter-blade physics slowing her fall */}
        <g transform={`translate(470, ${interpolate(p, [0, 0.92], [410, 690], { extrapolateRight: 'clamp' })}) rotate(${seatSpin})`}>
          <circle cx="0" cy="0" r="148" fill="none" stroke="#34D399" strokeWidth="2.5" strokeDasharray="36 28" opacity="0.45" />
          <circle cx="0" cy="0" r="172" fill="none" stroke="#F97316" strokeWidth="2" strokeDasharray="24 44" opacity="0.35" />
          {/* 3-seat aluminum airplane bench frame */}
          <rect x="-115" y="-22" width="230" height="58" rx="10" fill="#475569" stroke="#CBD5E1" strokeWidth="3.5" />
          <rect x="-105" y="-64" width="64" height="52" rx="8" fill="#334155" stroke="#94A3B8" strokeWidth="2.5" />
          <rect x="-32" y="-64" width="64" height="52" rx="8" fill="#334155" stroke="#94A3B8" strokeWidth="2.5" />
          <rect x="41" y="-64" width="64" height="52" rx="8" fill="#334155" stroke="#94A3B8" strokeWidth="2.5" />
          {/* Juliane strapped in center seat with seatbelt highlighted */}
          <circle cx="0" cy="-42" r="17" fill="#FDE68A" />
          <rect x="-15" y="-22" width="30" height="44" rx="10" fill="#F8FAFC" />
          {/* Seatbelt strap glowing orange */}
          <line x1="-22" y1="8" x2="22" y2="8" stroke="#F97316" strokeWidth="7" strokeLinecap="round" />
        </g>

        {/* Lush Emerald Amazon Canopy Rushing Up to Cushion the Fall! */}
        <g transform={`translate(0, ${canopyRiseY})`}>
          <path d="M 0 120 Q 120 30 240 100 T 500 80 T 760 110 T 1000 70 L 1000 400 L 0 400 Z" fill="#064E3B" />
          <path d="M 0 165 Q 160 80 340 145 T 680 125 T 1000 145 L 1000 400 L 0 400 Z" fill="#042F2E" />
        </g>
      </svg>

      {/* Giant Live Dropping Altitude Counter */}
      <div
        style={{
          position: 'absolute',
          left: layout.padX,
          right: layout.padX,
          top: layout.isVertical ? 150 : 102,
          padding: '16px 22px',
          borderRadius: 14,
          background: 'rgba(127, 29, 29, 0.58)',
          border: '2px solid #F97316',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div>
          <div style={{ fontFamily: theme.fontMono, fontSize: 16, color: '#FED7AA', letterSpacing: '0.14em' }}>
            FREE-FALL ALTITUDE
          </div>
          <div style={{ fontFamily: theme.fontMono, fontSize: 18, color: '#CBD5E1', marginTop: 2 }}>
            {altMeters.toLocaleString('en-US')} METERS • AUTOROTATION SPIN
          </div>
        </div>
        <div style={{ fontFamily: theme.fontMono, fontSize: 44, fontWeight: 900, color: '#FEF08A' }}>
          {altFeet.toLocaleString('en-US')} FT
        </div>
      </div>
    </AbsoluteFill>
  );
};

/**
 * Scene 3 (24–38s): Waking Up Alone — Dense Amazon Rainforest & Finding the Stream
 */
export const JulianeJungleAnim: React.FC<{ sceneFrames: number }> = ({ sceneFrames }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const layout = getSafeLayout(width, height);
  const theme = useStoryTheme();

  const p = interpolate(frame, [0, Math.max(sceneFrames, 1)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const walkX = interpolate(p, [0.15, 0.95], [260, 680], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const bobY = Math.abs(Math.sin(frame * 0.22)) * 8;
  const statEnter = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 16, stiffness: 150 } });

  return (
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, #06120F 0%, #0D261F 60%, #05120D 100%)' }}>
      <svg viewBox="0 0 1000 1000" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
        {/* Towering rainforest tree trunks in parallax */}
        {[90, 230, 410, 590, 770, 910].map((tx, i) => (
          <g key={i} opacity={i % 2 === 0 ? 0.55 : 0.32}>
            <rect x={tx - 24} y="140" width="48" height="680" fill="#071C17" />
            <ellipse cx={tx} cy="175" rx="115" ry="70" fill="#0A2E25" />
          </g>
        ))}

        {/* Misty rainforest floor & shimmering blue jungle creek */}
        <path d="M 0 720 Q 300 680 600 720 T 1000 710 L 1000 1000 L 0 1000 Z" fill="#07221B" />
        <path
          d="M 520 715 Q 640 760 720 820 T 920 980"
          fill="none"
          stroke="#38BDF8"
          strokeWidth="36"
          strokeLinecap="round"
          opacity="0.55"
        />
        <path
          d="M 520 715 Q 640 760 720 820 T 920 980"
          fill="none"
          stroke="#BAE6FD"
          strokeWidth="10"
          strokeDasharray="16 24"
          strokeDashoffset={-frame * 3}
          opacity="0.7"
        />

        {/* Broken airplane seat left behind on the left */}
        <g transform="translate(180, 700) rotate(-18)" opacity="0.75">
          <rect x="-45" y="-14" width="90" height="28" rx="5" fill="#475569" stroke="#94A3B8" strokeWidth="2" />
        </g>

        {/* Animated Juliane Silhouette Walking Toward the Stream */}
        <g transform={`translate(${walkX}, ${685 - bobY})`}>
          <circle cx="0" cy="-42" r="14" fill="#FDE68A" />
          <rect x="-11" y="-26" width="22" height="38" rx="8" fill="#F8FAFC" />
          {/* Walking legs */}
          <line x1="-5" y1="12" x2={-12 + Math.sin(frame * 0.25) * 14} y2="42" stroke="#E2E8F0" strokeWidth="6" strokeLinecap="round" />
          <line x1="5" y1="12" x2={12 - Math.sin(frame * 0.25) * 14} y2="42" stroke="#E2E8F0" strokeWidth="6" strokeLinecap="round" />
          {/* Soft locator glow around survivor */}
          <circle cx="0" cy="-5" r="56" fill="#34D399" opacity="0.14" />
        </g>

        {/* Overhead falling rainforest mist & rain */}
        {RAIN_DROPS.slice(0, 32).map((r, i) => (
          <line
            key={i}
            x1={r.x}
            y1={(r.y + frame * 12) % 900}
            x2={r.x - 4}
            y2={((r.y + frame * 12) % 900) + 20}
            stroke="#A7F3D0"
            strokeWidth="1.5"
            opacity="0.25"
          />
        ))}
      </svg>

      {/* Survival Odds Overlay */}
      <div
        style={{
          position: 'absolute',
          left: layout.padX,
          right: layout.padX,
          top: layout.isVertical ? 150 : 102,
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 14,
          opacity: statEnter,
        }}
      >
        <div style={{ padding: '14px 18px', borderRadius: 12, background: theme.bgCard, border: '1px solid #EF444488' }}>
          <div style={{ fontFamily: theme.fontMono, fontSize: 15, color: theme.textMuted }}>CRASH SURVIVORS</div>
          <div style={{ fontFamily: theme.fontMono, fontSize: 22, fontWeight: 900, color: '#FCA5A5', marginTop: 6 }}>14 WAITED • 1 WALKED</div>
        </div>
        <div style={{ padding: '14px 18px', borderRadius: 12, background: theme.bgCard, border: '1px solid #34D39988' }}>
          <div style={{ fontFamily: theme.fontMono, fontSize: 15, color: theme.textMuted }}>SURVIVAL RULE</div>
          <div style={{ fontFamily: theme.fontMono, fontSize: 22, fontWeight: 800, color: '#6EE7B7', marginTop: 6 }}>FOLLOW WATER →</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/**
 * Scene 4 (38–52s): 11 Days Downstream — Animated Amazon River Map, Caimans & Overhead Search Planes
 */
export const JulianeRiverAnim: React.FC<{ sceneFrames: number }> = ({ sceneFrames }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const layout = getSafeLayout(width, height);
  const theme = useStoryTheme();

  const p = interpolate(frame, [0, Math.max(sceneFrames, 1)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const dayCount = Math.min(11, Math.max(1, Math.round(interpolate(p, [0, 0.95], [1, 11]))));
  // Curved river path coordinates
  const jx = interpolate(p, [0, 0.35, 0.7, 1], [190, 420, 640, 810]);
  const jy = interpolate(p, [0, 0.35, 0.7, 1], [770, 560, 470, 290]);
  const searchPlaneX = interpolate(p, [0.1, 0.85], [-100, 1120], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const pulse = 0.5 + 0.5 * Math.sin(frame * 0.25);

  return (
    <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 50%, #0D261F 0%, #050D0B 78%)' }}>
      <svg viewBox="0 0 1000 1000" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
        {/* Topographic forest contour lines */}
        {[180, 320, 460].map((r, i) => (
          <circle key={i} cx="500" cy="520" r={r} fill="none" stroke="#10B981" strokeOpacity="0.12" strokeWidth="2" strokeDasharray="10 12" />
        ))}

        {/* Winding Amazon River (Shebonya River) */}
        <path
          d="M 150 820 C 260 680, 360 610, 460 550 C 580 480, 680 430, 850 250"
          fill="none"
          stroke="#0284C7"
          strokeWidth="62"
          strokeLinecap="round"
          opacity="0.52"
        />
        <path
          d="M 150 820 C 260 680, 360 610, 460 550 C 580 480, 680 430, 850 250"
          fill="none"
          stroke="#38BDF8"
          strokeWidth="12"
          strokeDasharray="14 22"
          strokeDashoffset={-frame * 3.5}
          opacity="0.72"
        />

        {/* Animated Caiman Danger Silhouettes Gliding Near Riverbanks */}
        {[
          { x: 350, y: 625, rot: -35 },
          { x: 605, y: 490, rot: -28 },
        ].map((c, i) => (
          <g key={i} transform={`translate(${c.x + Math.sin(frame * 0.1 + i) * 14}, ${c.y}) rotate(${c.rot})`} opacity="0.78">
            <ellipse cx="0" cy="0" rx="28" ry="8" fill="#0F172A" stroke="#F97316" strokeWidth="2" />
            <circle cx="18" cy="-3" r="2.2" fill="#F97316" />
          </g>
        ))}

        {/* Overhead Search Plane Passing Right Above Thick Canopy (Missing Her!) */}
        <g transform={`translate(${searchPlaneX}, 370)`} opacity="0.65">
          <polygon points="34,0 -18,-28 -8,0 -18,28" fill="#E2E8F0" />
          <text x="0" y="-36" textAnchor="middle" fill="#94A3B8" fontFamily="SF Mono, Menlo, monospace" fontSize="17" fontWeight="700">
            SEARCH PLANE (CANOPY BLOCKED)
          </text>
        </g>

        {/* Moving Survivor Beacon Downstream */}
        <g transform={`translate(${jx}, ${jy})`}>
          <circle cx="0" cy="0" r={18 + pulse * 14} fill="none" stroke="#34D399" strokeWidth="3" opacity={0.8 - pulse * 0.5} />
          <circle cx="0" cy="0" r="12" fill="#34D399" stroke="#050D0B" strokeWidth="3" />
          <text x="0" y="-28" textAnchor="middle" fill="#ECFDF5" fontFamily="SF Mono, Menlo, monospace" fontSize="22" fontWeight="800">
            JULIANE
          </text>
        </g>
      </svg>

      {/* Live 11-Day Survival Counter HUD */}
      <div
        style={{
          position: 'absolute',
          left: layout.padX,
          right: layout.padX,
          top: layout.isVertical ? 150 : 102,
          padding: '16px 22px',
          borderRadius: 14,
          background: theme.bgCard,
          border: '2px solid #34D399',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div>
          <div style={{ fontFamily: theme.fontMono, fontSize: 16, color: '#6EE7B7', letterSpacing: '0.14em' }}>
            ALONE IN THE AMAZON
          </div>
          <div style={{ fontFamily: theme.fontMono, fontSize: 18, color: '#CBD5E1', marginTop: 2 }}>
            NO FOOD • CAIMANS • DEEP CANOPY
          </div>
        </div>
        <div style={{ fontFamily: theme.fontMono, fontSize: 44, fontWeight: 900, color: '#FEF08A' }}>
          DAY {String(dayCount).padStart(2, '0')}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/**
 * Scene 5 (52–65s): DAY 11 — Glowing Wooden River Hut, Rescue Boat & Seamless Loop Payoff
 */
export const JulianeRescueAnim: React.FC<{ sceneFrames: number }> = ({ sceneFrames }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const layout = getSafeLayout(width, height);
  const theme = useStoryTheme();

  const p = interpolate(frame, [0, Math.max(sceneFrames, 1)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const boatX = interpolate(p, [0.25, 1], [360, 760], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const lanternGlow = 0.72 + 0.28 * Math.sin(frame * 0.25);

  return (
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, #071412 0%, #102B22 54%, #061A26 100%)' }}>
      <svg viewBox="0 0 1000 1000" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
        <defs>
          <radialGradient id="hutLantern" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FDE047" stopOpacity="0.95" />
            <stop offset="45%" stopColor="#F97316" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#F97316" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Distant Misty Forest Bank */}
        <path d="M 0 580 Q 250 510 520 560 T 1000 540 L 1000 720 L 0 720 Z" fill="#08241C" />

        {/* Wooden Lumberjack Hut with Warm Glowing Window */}
        <g transform="translate(260, 495)">
          <circle cx="0" cy="40" r="145" fill="url(#hutLantern)" opacity={lanternGlow} />
          <polygon points="-95,12 0,-64 95,12" fill="#451A03" stroke="#D97706" strokeWidth="3" />
          <rect x="-78" y="12" width="156" height="96" fill="#29150A" stroke="#92400E" strokeWidth="3" />
          <rect x="-22" y="34" width="44" height="40" rx="4" fill="#FEF08A" />
        </g>

        {/* Animated Shimmering River */}
        <path
          d={`M 0 650 Q 250 ${632 + Math.sin(frame * 0.12) * 12} 500 650 T 1000 650 L 1000 1000 L 0 1000 Z`}
          fill="#0C3547"
        />
        <path
          d={`M 0 715 Q 250 ${735 + Math.cos(frame * 0.12) * 12} 500 715 T 1000 715 L 1000 1000 L 0 1000 Z`}
          fill="#072230"
        />

        {/* Wooden Rescue Boat Gliding Across River */}
        <g transform={`translate(${boatX}, ${682 + Math.sin(frame * 0.18) * 5})`}>
          <polygon points="-75,-8 78,-8 58,22 -58,22" fill="#78350F" stroke="#F59E0B" strokeWidth="3" />
          {/* Rescuers + Juliane aboard */}
          <circle cx="-24" cy="-24" r="11" fill="#E2E8F0" />
          <circle cx="14" cy="-24" r="11" fill="#FDE68A" />
          <circle cx="42" cy="-22" r="11" fill="#CBD5E1" />
          {/* Wake ripple behind boat */}
          <line x1="-82" y1="14" x2="-155" y2="18" stroke="#BAE6FD" strokeWidth="4" strokeLinecap="round" opacity="0.6" />
        </g>
      </svg>

      {/* Final Impact Summary Banner */}
      <div
        style={{
          position: 'absolute',
          left: layout.padX,
          right: layout.padX,
          top: layout.isVertical ? 165 : 108,
          textAlign: 'center',
          opacity: interpolate(p, [0.15, 0.35], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
        }}
      >
        <div style={{ fontFamily: theme.fontMono, fontSize: 20, fontWeight: 700, letterSpacing: '0.18em', color: '#34D399' }}>
          DAY 11 • RESCUED BY LUMBERJACKS
        </div>
        <div style={{ fontFamily: theme.fontDisplay, fontSize: layout.isVertical ? 54 : 50, fontWeight: 900, color: '#F8FAFC', marginTop: 10, textShadow: '0 8px 26px rgba(0,0,0,0.85)' }}>
          10,000 FT FALL. SOLE SURVIVOR.
        </div>
      </div>
    </AbsoluteFill>
  );
};

/**
 * Scene 3 (NEW): Waking Up in the Wreckage — Broken Collarbone, Lost Glasses, One Shoe & 1 Bag of Christmas Candy
 */
export const JulianeWreckageAnim: React.FC<{ sceneFrames: number }> = ({ sceneFrames }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const layout = getSafeLayout(width, height);
  const theme = useStoryTheme();

  const p = interpolate(frame, [0, Math.max(sceneFrames, 1)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const item1 = spring({ frame: Math.max(0, frame - 10), fps, config: { damping: 14, stiffness: 200 } });
  const item2 = spring({ frame: Math.max(0, frame - 42), fps, config: { damping: 14, stiffness: 200 } });
  const item3 = spring({ frame: Math.max(0, frame - 78), fps, config: { damping: 13, stiffness: 210 } });
  const candyPulse = 1 + 0.06 * Math.sin(frame * 0.16);

  return (
    <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 52%, #132B23 0%, #050D0A 78%)' }}>
      <svg viewBox="0 0 1000 1000" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
        {/* Jungle floor silhouettes & rising mist */}
        <path d="M 0 740 Q 250 700 500 735 T 1000 725 L 1000 1000 L 0 1000 Z" fill="#071E17" />
        {/* Smoking overturned seat wreckage */}
        <g transform="translate(220, 725) rotate(-14)">
          <rect x="-85" y="-22" width="170" height="44" rx="8" fill="#334155" stroke="#94A3B8" strokeWidth="3" />
          <rect x="-72" y="-56" width="44" height="36" rx="6" fill="#1E293B" stroke="#64748B" strokeWidth="2" />
          <rect x="-20" y="-56" width="44" height="36" rx="6" fill="#1E293B" stroke="#64748B" strokeWidth="2" />
          <rect x="32" y="-56" width="44" height="36" rx="6" fill="#1E293B" stroke="#64748B" strokeWidth="2" />
        </g>

        {/* Rising smoke wisps from wreckage */}
        {[0, 1, 2].map((s) => {
          const sy = 670 - ((frame * 2.2 + s * 65) % 210);
          const sx = 210 + Math.sin(frame * 0.06 + s * 2) * 28;
          const alpha = interpolate(sy, [460, 670], [0, 0.35], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
          return <circle key={s} cx={sx} cy={sy} r={22 + (670 - sy) * 0.18} fill="#64748B" opacity={alpha} />;
        })}

        {/* Forensic Evidence Ring 1: Cracked Glasses (Top Left) */}
        <g transform={`translate(275, 420) scale(${item1})`} opacity={item1}>
          <circle cx="0" cy="0" r="92" fill="#0B1F1A" stroke="#38BDF8" strokeWidth="3" opacity="0.92" />
          {/* Broken eyeglasses icon */}
          <circle cx="-30" cy="-6" r="22" fill="none" stroke="#E2E8F0" strokeWidth="4.5" />
          <circle cx="30" cy="-6" r="22" fill="none" stroke="#E2E8F0" strokeWidth="4.5" />
          <line x1="-8" y1="-6" x2="8" y2="-6" stroke="#E2E8F0" strokeWidth="4.5" />
          {/* Crack line across lens */}
          <polyline points="18,-22 30,-8 24,2 40,12" fill="none" stroke="#EF4444" strokeWidth="3" />
          <text x="0" y="54" textAnchor="middle" fill="#94A3B8" fontFamily="SF Mono, Menlo, monospace" fontSize="16" fontWeight="700">
            GLASSES LOST
          </text>
        </g>

        {/* Forensic Evidence Ring 2: Single Sandal (Top Right) */}
        <g transform={`translate(725, 420) scale(${item2})`} opacity={item2}>
          <circle cx="0" cy="0" r="92" fill="#0B1F1A" stroke="#F97316" strokeWidth="3" opacity="0.92" />
          {/* Single sandal silhouette */}
          <ellipse cx="0" cy="-6" rx="44" ry="18" fill="#E2E8F0" stroke="#475569" strokeWidth="3" transform="rotate(-15)" />
          <path d="M -18 -14 Q 2 -28 24 -8" fill="none" stroke="#F97316" strokeWidth="5" strokeLinecap="round" />
          <text x="0" y="54" textAnchor="middle" fill="#FDBA74" fontFamily="SF Mono, Menlo, monospace" fontSize="16" fontWeight="700">
            1 SHOE ONLY
          </text>
        </g>

        {/* Hero Artifact Center: Single Bag of Christmas Candy (Bottom Center Spotlight) */}
        <g transform={`translate(540, 625) scale(${item3 * candyPulse})`} opacity={item3}>
          <circle cx="0" cy="0" r="138" fill="#F59E0B" opacity="0.12" />
          <circle cx="0" cy="0" r="108" fill="#17140D" stroke="#F59E0B" strokeWidth="4" />
          {/* Candy bag shape */}
          <polygon points="-32,-54 32,-54 18,-36 -18,-36" fill="#DC2626" />
          <rect x="-40" y="-36" width="80" height="72" rx="12" fill="#B91C1C" stroke="#FDE68A" strokeWidth="3" />
          {/* Wrapped sweets inside */}
          <circle cx="-16" cy="-6" r="11" fill="#FDE047" />
          <circle cx="15" cy="-10" r="11" fill="#34D399" />
          <circle cx="0" cy="14" r="11" fill="#F97316" />
          <text x="0" y="68" textAnchor="middle" fill="#FEF08A" fontFamily="SF Mono, Menlo, monospace" fontSize="17" fontWeight="800">
            1 CANDY BAG
          </text>
        </g>

        {/* Subtle scanning grid */}
        <line x1="120" y1={interpolate(p, [0, 1], [290, 760])} x2="880" y2={interpolate(p, [0, 1], [290, 760])} stroke="#34D399" strokeWidth="2" opacity="0.22" />
      </svg>

      {/* Top Survival Inventory HUD */}
      <div
        style={{
          position: 'absolute',
          left: layout.padX,
          right: layout.padX,
          top: layout.isVertical ? 150 : 102,
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 14,
        }}
      >
        <div style={{ padding: '14px 18px', borderRadius: 12, background: 'rgba(127, 29, 29, 0.55)', border: '1px solid #EF4444' }}>
          <div style={{ fontFamily: theme.fontMono, fontSize: 15, color: '#FECACA' }}>INJURIES</div>
          <div style={{ fontFamily: theme.fontMono, fontSize: 22, fontWeight: 900, color: '#FFFFFF', marginTop: 4 }}>
            BROKEN COLLARBONE
          </div>
        </div>
        <div style={{ padding: '14px 18px', borderRadius: 12, background: theme.bgCard, border: '1px solid #F59E0B' }}>
          <div style={{ fontFamily: theme.fontMono, fontSize: 15, color: '#FDE68A' }}>11-DAY RATIONS</div>
          <div style={{ fontFamily: theme.fontMono, fontSize: 22, fontWeight: 900, color: '#FEF08A', marginTop: 4 }}>
            1 BAG OF CANDY
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/**
 * Scene 6 (NEW): Day 10 Wooden Shelter — Pouring Gasoline Into Her Infected Wound to Flush Out 35 Maggots
 */
export const JulianeGasolineAnim: React.FC<{ sceneFrames: number }> = ({ sceneFrames }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const layout = getSafeLayout(width, height);
  const theme = useStoryTheme();

  const p = interpolate(frame, [0, Math.max(sceneFrames, 1)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const pourStart = 0.25;
  const pourProgress = interpolate(p, [pourStart, 0.92], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const canTilt = interpolate(p, [0.1, 0.3], [0, 48], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const larvaeRemaining = Math.max(0, Math.round(35 * (1 - pourProgress)));
  const isCleared = larvaeRemaining === 0;

  return (
    <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 45%, #2B170A 0%, #090C0A 78%)' }}>
      <svg viewBox="0 0 1000 1000" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
        {/* Wooden shelter plank texture background */}
        {[180, 310, 440, 570, 700, 830].map((y, i) => (
          <line key={i} x1="0" y1={y} x2="1000" y2={y} stroke="#451A03" strokeWidth="3" opacity="0.35" />
        ))}

        {/* Red Metal Gasoline Jerrycan Tilting to Pour */}
        <g transform={`translate(350, 370) rotate(${canTilt})`}>
          {/* Jerrycan handle */}
          <path d="M -55 -88 L 30 -88 L 30 -64 L -55 -64 Z" fill="none" stroke="#991B1B" strokeWidth="10" strokeLinejoin="round" />
          {/* Spout */}
          <polygon points="48,-76 92,-94 102,-74 56,-54" fill="#CBD5E1" stroke="#475569" strokeWidth="3" />
          {/* Jerrycan body */}
          <rect x="-72" y="-64" width="144" height="168" rx="14" fill="#DC2626" stroke="#FCA5A5" strokeWidth="4" />
          {/* Embossed X on jerrycan */}
          <line x1="-42" y1="-26" x2="42" y2="66" stroke="#991B1B" strokeWidth="10" strokeLinecap="round" />
          <line x1="42" y1="-26" x2="-42" y2="66" stroke="#991B1B" strokeWidth="10" strokeLinecap="round" />
          <text x="0" y="26" textAnchor="middle" fill="#FEF2F2" fontFamily="SF Mono, Menlo, monospace" fontSize="22" fontWeight="900">
            GASOLINE
          </text>
        </g>

        {/* Animated Amber Gasoline Droplets Pouring Down Into Wound Zone */}
        {p > pourStart
          ? [0, 1, 2, 3, 4, 5].map((d) => {
              const t = ((frame * 0.065 + d * 0.17) % 1);
              const dx = interpolate(t, [0, 1], [472, 540]);
              const dy = interpolate(t, [0, 1], [375, 650]);
              return (
                <ellipse
                  key={d}
                  cx={dx}
                  cy={dy}
                  rx="7"
                  ry="14"
                  fill="#F59E0B"
                  opacity={1 - Math.abs(t - 0.5) * 0.4}
                />
              );
            })
          : null}

        {/* Medical Bio-Alert Target Ring Below */}
        <g transform="translate(540, 680)">
          <circle
            cx="0"
            cy="0"
            r="142"
            fill={isCleared ? 'rgba(16, 185, 129, 0.12)' : 'rgba(239, 68, 68, 0.14)'}
            stroke={isCleared ? '#34D399' : '#EF4444'}
            strokeWidth="4"
            strokeDasharray="16 10"
          />
          <circle cx="0" cy="0" r="96" fill="#130D0A" stroke={isCleared ? '#6EE7B7' : '#F97316'} strokeWidth="3" />

          {/* Stylized amber bio-dots flushing outward as gasoline pours */}
          {Array.from({ length: 14 }, (_, idx) => {
            const angle = (idx / 14) * Math.PI * 2 + p * 0.8;
            const threshold = idx / 14;
            const flushed = pourProgress > threshold;
            const dist = flushed ? interpolate(pourProgress - threshold, [0, 0.25], [42, 165], { extrapolateRight: 'clamp' }) : 28 + (idx % 3) * 18;
            const dotAlpha = flushed ? interpolate(pourProgress - threshold, [0, 0.25], [0.95, 0], { extrapolateRight: 'clamp' }) : 0.9;
            return (
              <circle
                key={idx}
                cx={Math.cos(angle) * dist}
                cy={Math.sin(angle) * dist}
                r="7"
                fill="#FDE047"
                opacity={dotAlpha}
              />
            );
          })}

          <text x="0" y="-8" textAnchor="middle" fill={isCleared ? '#6EE7B7' : '#FCA5A5'} fontFamily="SF Mono, Menlo, monospace" fontSize="22" fontWeight="900">
            {isCleared ? 'WOUND FLUSHED' : 'INFECTED WOUND'}
          </text>
          <text x="0" y="24" textAnchor="middle" fill="#E2E8F0" fontFamily="SF Mono, Menlo, monospace" fontSize="17">
            {isCleared ? "FATHER'S FIELD TRICK" : 'POURING FUEL...'}
          </text>
        </g>
      </svg>

      {/* Top Day-10 Medical Telemetry HUD */}
      <div
        style={{
          position: 'absolute',
          left: layout.padX,
          right: layout.padX,
          top: layout.isVertical ? 150 : 102,
          padding: '16px 22px',
          borderRadius: 14,
          background: isCleared ? 'rgba(6, 78, 59, 0.72)' : 'rgba(127, 29, 29, 0.62)',
          border: `2px solid ${isCleared ? '#34D399' : '#EF4444'}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div>
          <div style={{ fontFamily: theme.fontMono, fontSize: 16, color: isCleared ? '#A7F3D0' : '#FECACA', letterSpacing: '0.14em' }}>
            DAY 10 • WOODEN SHELTER
          </div>
          <div style={{ fontFamily: theme.fontMono, fontSize: 18, color: '#F8FAFC', marginTop: 2 }}>
            GASOLINE FIELD REMEDY
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontFamily: theme.fontMono, fontSize: 40, fontWeight: 900, color: isCleared ? '#6EE7B7' : '#FEF08A', lineHeight: 1 }}>
            {larvaeRemaining}
          </div>
          <div style={{ fontFamily: theme.fontMono, fontSize: 13, color: '#CBD5E1', marginTop: 2 }}>
            {isCleared ? 'CLEARED' : 'MAGGOTS'}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
