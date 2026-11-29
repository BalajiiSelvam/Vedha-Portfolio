import { useState } from 'react';
import {
  FinalStyleBuildState,
  ImageBuildState,
  LayoutBuildState,
  PORTFOLIO_CONTENT,
} from '../types/portfolio';

interface HeroRightColumnProps {
  imageBuild: ImageBuildState;
  layoutBuild: LayoutBuildState;
  finalStyle: FinalStyleBuildState;
  setImageRef: (el: HTMLDivElement | null) => void;
}

export function HeroRightColumn({
  imageBuild,
  layoutBuild,
  finalStyle,
  setImageRef,
}: HeroRightColumnProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const {
    frameProgress,
    showFrame,
    revealProgress,
    revealing,
    imageScale,
    frameDimensions,
    done,
  } = imageBuild;

  const isFrameVisible = frameProgress > 0;
  const isImageVisible = revealProgress > 0;
  const polish = finalStyle.portraitGlowProgress;

  return (
    <div
      className="flex w-full items-center justify-center lg:col-span-5"
      style={{
        transform:
          layoutBuild.rightShiftX !== 0 || layoutBuild.rightShiftY !== 0
            ? `translate3d(${layoutBuild.rightShiftX}px, ${layoutBuild.rightShiftY}px, 0)`
            : undefined,
      }}
    >
      <div
        ref={setImageRef}
        className="relative aspect-[3/4] w-full max-w-[360px] sm:max-w-[400px] lg:max-w-[420px]"
      >
        {/* Offset layered sketchbook backing card that slides in during Cursor 10 Final Styling */}
        {polish > 0.02 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-2xl border border-dashed border-[#F4A261]/40 bg-[#151A26]/70 transition-all duration-500"
            style={{
              opacity: polish,
              transform: `translate3d(${(polish * 14).toFixed(1)}px, ${(polish * 14).toFixed(1)}px, 0)`,
            }}
          />
        )}

        {/* Redesigned Developer Editor-Window Portrait Frame */}
        {isImageVisible && (
          <div
            className="relative flex h-full w-full flex-col overflow-hidden rounded-2xl bg-[#141822] transition-all duration-500"
            style={{
              clipPath: `inset(0 0 ${(1 - revealProgress) * 100}% 0 round 16px)`,
              border:
                polish > 0.2
                  ? '1.5px solid rgba(244, 162, 97, 0.35)'
                  : '1px solid rgba(243, 239, 230, 0.14)',
              boxShadow:
                polish > 0.2
                  ? `0 26px 64px -26px rgba(0, 0, 0, 0.85), 0 0 0 1px rgba(122, 162, 247, ${(polish * 0.12).toFixed(3)})`
                  : undefined,
            }}
          >
            {/* Minimalist Developer Window Header Bar */}
            <div
              aria-hidden="true"
              className="flex h-9 shrink-0 items-center justify-between border-b border-[#252C3D] bg-[#181D2A] px-4"
            >
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#F28482]/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#E9C46A]/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#7BD88F]/80" />
              </div>
              <span className="text-sm tracking-[0.03em] text-[#8E96A8]">
                portrait.dev
              </span>
            </div>

            {/* Studio Portrait Viewport */}
            <div className="relative flex-1 overflow-hidden bg-[#0A0D13]">
              {!imgFailed ? (
                <img
                  src={PORTFOLIO_CONTENT.portraitUrl}
                  alt={PORTFOLIO_CONTENT.portraitAlt}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-cover object-top will-change-transform"
                  style={{
                    transform: `scale(${imageScale})`,
                    filter: polish > 0.2 ? 'contrast(1.03) sepia(0.08)' : undefined,
                  }}
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-b from-[#171C28] to-[#0E121B] text-[#F4A261]">
                  <span className="text-4xl tracking-wide">AV</span>
                </div>
              )}

              {/* Subtle warm-midnight bottom vignette blending studio portrait into the frame */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0E121B]/90 via-[#0E121B]/35 to-transparent"
              />
              {polish > 0.15 && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#F4A261]/[0.07] via-transparent to-[#7AA2F7]/[0.08]"
                  style={{ opacity: polish }}
                />
              )}
            </div>
          </div>
        )}

        {/* Active horizontal reveal scan line following Cursor 5 while unveiling portrait */}
        {revealing && revealProgress > 0 && revealProgress < 1 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-0 left-0 h-0.5 bg-[#F28482]/90 shadow-[0_0_12px_rgba(242,132,130,0.65)]"
            style={{
              top: `${revealProgress * 100}%`,
            }}
          />
        )}

        {/* Temporary coral wireframe container drawn by Cursor 5 */}
        {showFrame && isFrameVisible && !done && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 rounded-2xl border border-[#F28482]/80 bg-[#F28482]/[0.04]"
            style={{
              width: `${frameProgress * 100}%`,
              height: `${frameProgress * 100}%`,
            }}
          >
            <span className="absolute -top-1 -left-1 h-2 w-2 border border-[#F28482] bg-[#0E121B]" />
            <span className="absolute -top-1 -right-1 h-2 w-2 border border-[#F28482] bg-[#0E121B]" />
            <span className="absolute -bottom-1 -left-1 h-2 w-2 border border-[#F28482] bg-[#0E121B]" />
            <span className="absolute -right-1 -bottom-1 h-2 w-2 border border-[#F28482] bg-[#0E121B]" />

            {frameProgress < 1 && frameDimensions.width > 40 && (
              <span className="absolute right-2 bottom-2 rounded bg-[#F28482] px-2 py-0.5 text-xs tabular-nums leading-none text-[#0D1017]">
                {frameDimensions.width} × {frameDimensions.height}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
