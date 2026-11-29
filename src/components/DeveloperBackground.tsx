import { useEffect, useState } from 'react';
import {
  BackgroundBuildState,
  FinalStyleBuildState,
  LayoutBuildState,
} from '../types/portfolio';

interface DeveloperBackgroundProps {
  background: BackgroundBuildState;
  layout: LayoutBuildState;
  finalStyle: FinalStyleBuildState;
}

interface FloatingSymbol {
  id: string;
  symbol: string;
  left: string;
  top: string;
  size: string;
  color: string;
  alt: boolean;
  delay: string;
  threshold: number;
}

const FLOATING_SYMBOLS: FloatingSymbol[] = [
  { id: 's1', symbol: '{ }', left: '5%', top: '14%', size: 'text-2xl', color: '#7AA2F7', alt: false, delay: '0s', threshold: 0.05 },
  { id: 's2', symbol: '</>', left: '89%', top: '12%', size: 'text-xl', color: '#7BD88F', alt: true, delay: '-2.5s', threshold: 0.12 },
  { id: 's3', symbol: '=>', left: '48%', top: '15%', size: 'text-2xl', color: '#E9C46A', alt: false, delay: '-5s', threshold: 0.2 },
  { id: 's4', symbol: '!==', left: '93%', top: '48%', size: 'text-xl', color: '#F28482', alt: true, delay: '-1.8s', threshold: 0.28 },
  { id: 's5', symbol: '[ ]', left: '4%', top: '62%', size: 'text-2xl', color: '#BB9AF7', alt: true, delay: '-4.2s', threshold: 0.36 },
  { id: 's6', symbol: '&&', left: '52%', top: '76%', size: 'text-xl', color: '#7BD88F', alt: false, delay: '-6.1s', threshold: 0.44 },
  { id: 's7', symbol: '();', left: '88%', top: '82%', size: 'text-2xl', color: '#F4A261', alt: false, delay: '-3.3s', threshold: 0.52 },
  { id: 's8', symbol: '0x2A', left: '16%', top: '86%', size: 'text-lg', color: '#7AA2F7', alt: true, delay: '-7.4s', threshold: 0.6 },
  { id: 's9', symbol: '::', left: '34%', top: '19%', size: 'text-2xl', color: '#F28482', alt: true, delay: '-2.1s', threshold: 0.68 },
  { id: 's10', symbol: 'λ', left: '72%', top: '20%', size: 'text-2xl', color: '#E9C46A', alt: false, delay: '-8.2s', threshold: 0.76 },
  { id: 's11', symbol: '/* */', left: '66%', top: '89%', size: 'text-lg', color: '#BB9AF7', alt: true, delay: '-4.9s', threshold: 0.84 },
];

interface SnippetSlotConfig {
  id: string;
  left: string;
  top: string;
  pool: Array<{ text: string; color: string; isTerminal?: boolean }>;
  cycleMs: number;
  offsetMs: number;
  threshold: number;
}

const SNIPPET_SLOTS: SnippetSlotConfig[] = [
  {
    id: 'slot-tl',
    left: '3.5%',
    top: '23%',
    cycleMs: 7400,
    offsetMs: 0,
    threshold: 0.14,
    pool: [
      { text: 'const init = () => "Hello World";', color: '#7AA2F7' },
      { text: '$ Compiling... done (38ms)', color: '#7BD88F', isTerminal: true },
      { text: 'import { craft } from "./studio";', color: '#BB9AF7' },
    ],
  },
  {
    id: 'slot-tr',
    left: '74%',
    top: '13%',
    cycleMs: 8200,
    offsetMs: 1800,
    threshold: 0.28,
    pool: [
      { text: '$ Debugging... 0 warnings', color: '#E9C46A', isTerminal: true },
      { text: 'console.log("Hello World");', color: '#7BD88F' },
      { text: 'export default Portfolio;', color: '#7AA2F7' },
    ],
  },
  {
    id: 'slot-mid',
    left: '44%',
    top: '28%',
    cycleMs: 9100,
    offsetMs: 3200,
    threshold: 0.42,
    pool: [
      { text: 'if (ready) ship();', color: '#F4A261' },
      { text: '$ npm run build -> ok', color: '#7BD88F', isTerminal: true },
      { text: 'await compileLayout();', color: '#7AA2F7' },
    ],
  },
  {
    id: 'slot-bl',
    left: '4.5%',
    top: '79%',
    cycleMs: 7800,
    offsetMs: 900,
    threshold: 0.56,
    pool: [
      { text: 'Hello World', color: '#7BD88F' },
      { text: 'git commit -m "polish ui"', color: '#E9C46A', isTerminal: true },
      { text: 'return <Experience />;', color: '#BB9AF7' },
    ],
  },
  {
    id: 'slot-br',
    left: '73%',
    top: '87%',
    cycleMs: 8600,
    offsetMs: 4100,
    threshold: 0.7,
    pool: [
      { text: '$ Compiling... bundle ready', color: '#7BD88F', isTerminal: true },
      { text: 'while (coding) { learn(); }', color: '#7AA2F7' },
      { text: '$ Debugging... watch mode', color: '#F4A261', isTerminal: true },
    ],
  },
];

interface DiagnosticEvent {
  code: string;
  message: string;
  color: string;
  left: string;
  top: string;
}

const DIAGNOSTIC_EVENTS: DiagnosticEvent[] = [
  { code: 'SyntaxError', message: "unexpected token '}'", color: '#F28482', left: '54%', top: '12%' },
  { code: '404', message: 'coffee_refill not found', color: '#E9C46A', left: '6%', top: '46%' },
  { code: 'Debugging...', message: 'stepping into render()', color: '#7AA2F7', left: '78%', top: '64%' },
  { code: 'Compiling...', message: 'optimizing modules', color: '#7BD88F', left: '28%', top: '88%' },
  { code: 'SyntaxError', message: 'missing semicolon at line 42', color: '#F28482', left: '80%', top: '28%' },
  { code: '404', message: 'bugs_found -> 0 results', color: '#F4A261', left: '42%', top: '86%' },
];

export function DeveloperBackground({
  background,
  layout,
  finalStyle,
}: DeveloperBackgroundProps) {
  const [clockMs, setClockMs] = useState(0);

  useEffect(() => {
    let rafId = 0;
    const start = performance.now();
    let lastEmit = 0;

    const tick = (now: number) => {
      // Smooth 20fps clock update for typing code snippets & subtle diagnostics
      if (now - lastEmit >= 50) {
        lastEmit = now;
        setClockMs(now - start);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const { gridProgress, particleProgress, ambientGlowProgress, emitterPos } =
    background;
  const { showGridGuides, guideOpacity, activeSpacingLabel } = layout;
  const { cornerAccentsProgress, polishProgress } = finalStyle;

  // Keep screen 100% pure black during the initial empty phase
  const hasStarted =
    gridProgress > 0.001 ||
    particleProgress > 0.001 ||
    ambientGlowProgress > 0.001;

  // Occasional diagnostic error / status callout cycle (every 5.8s)
  const diagPeriod = 5800;
  const diagIdx = Math.floor(clockMs / diagPeriod) % DIAGNOSTIC_EVENTS.length;
  const diagLocal = (clockMs % diagPeriod) / diagPeriod;
  const diagItem = DIAGNOSTIC_EVENTS[diagIdx];
  const diagOpacity =
    particleProgress < 0.55
      ? 0
      : diagLocal < 0.14
        ? (diagLocal / 0.14) * 0.28
        : diagLocal < 0.62
          ? 0.28
          : diagLocal < 0.8
            ? (1 - (diagLocal - 0.62) / 0.18) * 0.28
            : 0;
  const diagTypedLen = Math.ceil(
    Math.min(1, diagLocal / 0.28) * diagItem.message.length
  );

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden select-none"
    >
      {/* Rich Warm-Midnight Studio Canvas fading over the initial empty black screen */}
      {hasStarted && (
        <div
          className="absolute inset-0 transition-opacity duration-700"
          style={{
            opacity: Math.min(1, gridProgress * 1.15),
            background:
              'radial-gradient(ellipse 85% 75% at 18% 15%, #161C28 0%, #0E121B 52%, #090C12 100%)',
          }}
        />
      )}

      {/* Subtle Warm Studio Color Depth Washes (Amber/Periwinkle/Sage, zero generic neon) */}
      {ambientGlowProgress > 0 && (
        <>
          <div
            className="absolute right-[6%] top-[10%] h-[540px] w-[540px] rounded-full"
            style={{
              opacity: ambientGlowProgress * (0.85 + polishProgress * 0.15),
              transform: `scale(${0.5 + ambientGlowProgress * 0.5})`,
              background:
                'radial-gradient(circle, rgba(244,162,97,0.09) 0%, rgba(122,162,247,0.045) 42%, rgba(14,18,27,0) 72%)',
            }}
          />
          <div
            className="absolute bottom-[-8%] left-[5%] h-[500px] w-[500px] rounded-full"
            style={{
              opacity: ambientGlowProgress * 0.9,
              transform: `scale(${0.5 + ambientGlowProgress * 0.5})`,
              background:
                'radial-gradient(circle, rgba(123,216,143,0.075) 0%, rgba(122,162,247,0.04) 44%, rgba(14,18,27,0) 72%)',
            }}
          />
        </>
      )}

      {/* Dotted Engineering Notebook Matrix drawn by Cursor 6 */}
      {gridProgress > 0 && (
        <div
          className="absolute inset-0"
          style={{
            opacity: gridProgress,
            backgroundImage:
              'radial-gradient(rgba(243, 239, 230, 0.085) 1px, transparent 1px)',
            backgroundSize: '30px 30px',
            maskImage:
              'radial-gradient(ellipse 90% 85% at 50% 48%, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.22) 72%, transparent 100%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 90% 85% at 50% 48%, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.22) 72%, transparent 100%)',
          }}
        />
      )}

      {/* Drifting Programming Syntax Symbols distributed across the canvas */}
      {particleProgress > 0.02 &&
        FLOATING_SYMBOLS.map((item) => {
          const vis = Math.max(
            0,
            Math.min(1, (particleProgress - item.threshold * 0.85) / 0.18)
          );
          if (vis <= 0.01) return null;

          return (
            <span
              key={item.id}
              className={`absolute tracking-wider ${item.size} ${
                item.alt ? 'animate-code-float-alt' : 'animate-code-float'
              }`}
              style={{
                left: item.left,
                top: item.top,
                color: item.color,
                opacity: vis * 0.16,
                animationDelay: item.delay,
              }}
            >
              {item.symbol}
            </span>
          );
        })}

      {/* Live Typing Code Snippets & Terminal Output Fragments */}
      {particleProgress > 0.1 &&
        SNIPPET_SLOTS.map((slot) => {
          const vis = Math.max(
            0,
            Math.min(1, (particleProgress - slot.threshold * 0.85) / 0.2)
          );
          if (vis <= 0.01) return null;

          const shifted = clockMs + slot.offsetMs;
          const poolIdx = Math.floor(shifted / slot.cycleMs) % slot.pool.length;
          const localP = (shifted % slot.cycleMs) / slot.cycleMs;
          const entry = slot.pool[poolIdx];

          // Smooth fade-in -> type -> hold -> drift & fade-out lifecycle
          let alpha = 0;
          if (localP < 0.12) {
            alpha = localP / 0.12;
          } else if (localP < 0.78) {
            alpha = 1;
          } else if (localP < 0.94) {
            alpha = 1 - (localP - 0.78) / 0.16;
          }

          const typeProgress = Math.min(1, Math.max(0, (localP - 0.04) / 0.36));
          const typedChars = Math.ceil(typeProgress * entry.text.length);
          const visibleText = entry.text.slice(0, typedChars);
          const driftY = -localP * 14;

          if (alpha <= 0.01) return null;

          return (
            <div
              key={slot.id}
              className="absolute hidden whitespace-nowrap text-[15px] tracking-[0.02em] sm:block"
              style={{
                left: slot.left,
                top: slot.top,
                color: entry.color,
                opacity: vis * alpha * 0.23,
                transform: `translate3d(0, ${driftY.toFixed(1)}px, 0)`,
              }}
            >
              <span
                className={
                  entry.isTerminal
                    ? 'inline-flex items-center gap-1.5 rounded-md border border-white/[0.08] bg-[#141923]/60 px-2.5 py-0.5'
                    : ''
                }
              >
                {visibleText}
                {typeProgress < 1 && (
                  <span
                    className="animate-caret ml-0.5 inline-block h-[0.85em] w-[2px] align-middle"
                    style={{ backgroundColor: entry.color }}
                  />
                )}
              </span>
            </div>
          );
        })}

      {/* Occasional Subtle Developer Error / Debugging Callouts */}
      {diagOpacity > 0.01 && (
        <div
          className="absolute hidden items-center gap-2 rounded-lg border px-3 py-1 text-[15px] tracking-[0.02em] md:inline-flex"
          style={{
            left: diagItem.left,
            top: diagItem.top,
            opacity: diagOpacity,
            color: diagItem.color,
            borderColor: `${diagItem.color}55`,
            backgroundColor: 'rgba(17, 21, 30, 0.72)',
            transform: `translate3d(0, ${(-diagLocal * 10).toFixed(1)}px, 0)`,
          }}
        >
          <span className="underline decoration-dotted underline-offset-4">
            {diagItem.code}
          </span>
          <span className="text-[#C6CCD8]">
            {diagItem.message.slice(0, diagTypedLen)}
          </span>
        </div>
      )}

      {/* Temporary emitter ring shown ONLY while Cursor 6 initializes background FX */}
      {emitterPos.active && (
        <div
          className="absolute h-28 w-28 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-[#BB9AF7]/45"
          style={{
            left: emitterPos.x,
            top: emitterPos.y,
            background:
              'radial-gradient(circle, rgba(187,154,247,0.14) 0%, rgba(0,0,0,0) 70%)',
          }}
        />
      )}

      {/* Temporary layout alignment rulers drawn ONLY while Cursor 9 aligns columns */}
      {showGridGuides && guideOpacity > 0.01 && (
        <div className="absolute inset-0" style={{ opacity: guideOpacity }}>
          <div className="absolute top-20 bottom-10 left-[53%] w-px border-l border-dashed border-[#A3E635]/45" />
          <div className="absolute top-20 bottom-10 left-[11%] w-px border-l border-dashed border-[#A3E635]/25" />
          <div className="absolute top-20 bottom-10 right-[11%] w-px border-l border-dashed border-[#A3E635]/25" />
          {activeSpacingLabel && (
            <div className="absolute top-24 left-[53%] ml-3 rounded bg-[#A3E635] px-2 py-0.5 text-xs leading-none text-[#0D1017]">
              {activeSpacingLabel}
            </div>
          )}
        </div>
      )}

      {/* Subtle sketchbook margin corner marks placed by Cursor 10 */}
      {cornerAccentsProgress > 0 && (
        <div
          className="absolute inset-5 sm:inset-8"
          style={{ opacity: cornerAccentsProgress }}
        >
          <span className="absolute top-0 left-0 h-4 w-4 rounded-tl border-t-2 border-l-2 border-[#F4A261]/35" />
          <span className="absolute top-0 right-0 h-4 w-4 rounded-tr border-t-2 border-r-2 border-[#7AA2F7]/35" />
          <span className="absolute bottom-0 left-0 h-4 w-4 rounded-bl border-b-2 border-l-2 border-[#7BD88F]/35" />
          <span className="absolute right-0 bottom-0 h-4 w-4 rounded-br border-r-2 border-b-2 border-[#F28482]/35" />
        </div>
      )}
    </div>
  );
}
