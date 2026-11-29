import { CursorVisualState } from '../types/portfolio';

interface CursorOverlayProps {
  cursors: CursorVisualState[];
  allDone: boolean;
}

export function CursorOverlay({ cursors, allDone }: CursorOverlayProps) {
  if (allDone || cursors.length === 0) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden select-none"
    >
      {cursors.map((cursor) => {
        if (cursor.opacity <= 0.005) return null;

        return (
          <div
            key={cursor.id}
            className="absolute top-0 left-0 will-change-transform"
            style={{
              transform: `translate3d(${cursor.x}px, ${cursor.y}px, 0)`,
              opacity: cursor.opacity,
            }}
          >
            {/* Click ripple emitted when the cursor places, styles, or commits an element */}
            {cursor.clicking && (
              <span
                key={`${cursor.id}-click-${cursor.clickSeq}`}
                className="animate-click-ring pointer-events-none absolute top-0 left-0 h-5 w-5 rounded-full border"
                style={{ borderColor: cursor.color }}
              />
            )}

            {/* Crisp vector cursor pointer */}
            <svg
              width="18"
              height="20"
              viewBox="0 0 20 22"
              fill="none"
              className="block drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]"
              style={{
                transform: cursor.clicking ? 'scale(0.9)' : 'scale(1)',
                transition: 'transform 100ms ease-out',
              }}
            >
              <path
                d="M2.2 1.8L17.4 10.6L10.3 12.1L7.1 19.2L2.2 1.8Z"
                fill={cursor.color}
                stroke="#0D1017"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
            </svg>

            {/* Patrick Hand role label matching redesigned aesthetic */}
            <div
              className="ml-3.5 -mt-0.5 inline-flex items-center rounded px-2 py-0.5 text-[13px] leading-none tracking-[0.02em] text-[#0D1017] shadow-md whitespace-nowrap"
              style={{ backgroundColor: cursor.color }}
            >
              {cursor.label}
            </div>
          </div>
        );
      })}
    </div>
  );
}
