import { LayoutGrid, Rows3 } from 'lucide-react';
import {
  FinalStyleBuildState,
  NAV_ITEMS,
  NavBuildState,
  NavItemId,
} from '../types/portfolio';

interface NavbarProps {
  build: NavBuildState;
  finalStyle: FinalStyleBuildState;
  activeNav: NavItemId;
  isArranged: boolean;
  onToggleArrange: () => void;
  onSelectNav: (item: NavItemId) => void;
  setHeaderRef: (el: HTMLDivElement | null) => void;
  setNavItemRef: (index: number, el: HTMLAnchorElement | null) => void;
}

export function Navbar({
  build,
  finalStyle,
  activeNav,
  isArranged,
  onToggleArrange,
  onSelectNav,
  setHeaderRef,
  setNavItemRef,
}: NavbarProps) {
  const {
    barLineProgress,
    visibleCount,
    activeItemTyping,
    highlightIndex,
    stylingProgress,
    styledUpTo,
    activeUnderlineProgress,
    showNavGuides,
    done,
  } = build;

  return (
    <header
      className={`sticky top-0 z-30 w-full transition-colors duration-300 ${
        done ? 'bg-[#0E121B]/85 backdrop-blur-md' : 'bg-transparent'
      }`}
    >
      <div
        ref={setHeaderRef}
        className="relative mx-auto flex h-22 w-full items-center justify-between gap-3 px-4 sm:px-6 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:px-8"
      >
        {/* Left balance spacer on desktop so primary navigation stays strictly centered */}
        <div className="hidden lg:block" aria-hidden="true" />

        {/* Temporary horizontal alignment guide shown while Cursor 7 styles nav alignment */}
        {showNavGuides && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-12 top-1/2 h-px -translate-y-1/2 border-t border-dashed border-[#F4A261]/40"
          />
        )}

        <nav
          aria-label="Primary"
          className="flex min-w-0 items-center justify-center gap-3.5 overflow-x-auto sm:gap-6 md:gap-9 lg:gap-10 lg:overflow-visible"
        >
          {NAV_ITEMS.map((item, idx) => {
            const isCompleted = idx < visibleCount;
            const isTyping = activeItemTyping?.index === idx;
            const charCount = isCompleted
              ? item.length
              : isTyping && activeItemTyping
                ? Math.max(1, Math.ceil(activeItemTyping.progress * item.length))
                : 0;

            const isVisible = charCount > 0;
            const isActive = !isArranged && activeNav === item;
            const isBeingPlaced = highlightIndex === idx && !isCompleted;
            const isStyled = idx <= styledUpTo || done;

            return (
              <a
                key={item}
                ref={(el) => setNavItemRef(idx, el)}
                href={`#${item.toLowerCase()}`}
                onClick={(e) => {
                  e.preventDefault();
                  onSelectNav(item);
                  if (window.history.replaceState) {
                    window.history.replaceState(null, '', `#${item.toLowerCase()}`);
                  }
                }}
                aria-current={isActive ? 'page' : undefined}
                tabIndex={done ? 0 : -1}
                className={`relative py-2 whitespace-nowrap shrink-0 transition-all duration-300 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F4A261] ${
                  isVisible ? 'pointer-events-auto' : 'pointer-events-none'
                } ${
                  isStyled
                    ? 'text-[18.5px] tracking-[0.03em] sm:text-[21px]'
                    : 'text-[17px] tracking-normal'
                } ${
                  !isStyled
                    ? 'text-[#6B7280]'
                    : isActive
                      ? 'text-[#F4A261]'
                      : 'text-[#B4BAC8] hover:text-[#F3EFE6]'
                }`}
              >
                {/* Invisible layout anchor ensures exact final coordinates before creation */}
                <span
                  className="invisible text-[18.5px] tracking-[0.03em] select-none sm:text-[21px]"
                  aria-hidden="true"
                >
                  {item}
                </span>

                {/* Progressively created visible label */}
                {isVisible && (
                  <span className="absolute inset-0 flex items-center">
                    {item.slice(0, charCount)}
                  </span>
                )}

                {/* Temporary wireframe box while Cursor 1 creates this link */}
                {isBeingPlaced && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-x-2 inset-y-0.5 rounded border border-[#7AA2F7]/70 bg-[#7AA2F7]/[0.08]"
                  />
                )}

                {/* Brief amber styling highlight while Cursor 7 styles this link */}
                {!done && isStyled && showNavGuides && styledUpTo === idx && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-x-2 inset-y-0.5 rounded border border-[#F4A261]/65 bg-[#F4A261]/[0.08]"
                  />
                )}

                {/* Clean straight active underline drawn by Cursor 7 */}
                {isActive && (done || activeUnderlineProgress > 0) && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-0 bottom-0 left-0 h-[2px] origin-left rounded-full transition-transform duration-200"
                    style={{
                      transform: `scaleX(${done ? 1 : activeUnderlineProgress})`,
                      backgroundColor:
                        finalStyle.polishProgress > 0.3 ? '#F4A261' : '#E9C46A',
                    }}
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Extreme Top-Right Arrange Layout Toggle Button */}
        <div
          className="flex shrink-0 justify-end transition-opacity duration-500"
          style={{
            opacity: done ? 1 : 0,
            pointerEvents: done ? 'auto' : 'none',
          }}
        >
          <button
            type="button"
            onClick={onToggleArrange}
            aria-pressed={isArranged}
            title={
              isArranged
                ? 'Return to vertical scrolling layout'
                : 'Arrange all six sections in a single-screen overview'
            }
            className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-1.5 text-[18px] leading-none tracking-[0.03em] transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F4A261] sm:px-4 sm:py-2 sm:text-[19px] ${
              isArranged
                ? 'border-[#F4A261] bg-[#F4A261]/20 text-[#F4A261] shadow-[0_0_22px_-6px_rgba(244,162,97,0.55)]'
                : 'border-[#F4A261]/38 bg-[#151A24]/90 text-[#F5F0E6] hover:border-[#F4A261]/85 hover:bg-[#F4A261]/12 hover:text-[#F4A261] hover:shadow-[0_0_18px_-6px_rgba(244,162,97,0.4)]'
            }`}
          >
            {isArranged ? (
              <Rows3 className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <LayoutGrid className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span>Arrange</span>
          </button>
        </div>

        {/* Dashed notebook hairline rule drawn across the header by Cursor 1 & styled by Cursor 7 */}
        {barLineProgress > 0 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-px origin-left transition-all duration-300"
            style={{
              transform: `scaleX(${barLineProgress})`,
              borderBottom:
                stylingProgress > 0.25
                  ? '1px dashed rgba(244, 162, 97, 0.24)'
                  : '1px solid rgba(243, 239, 230, 0.14)',
            }}
          />
        )}
      </div>
    </header>
  );
}

