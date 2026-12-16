import React from 'react';

interface ChromeTextProps {
  text: string;
  className?: string;
  as?: 'h1' | 'h2' | 'h3' | 'span' | 'div';
  charClassName?: string;
  glowClassName?: string;
  nowrap?: boolean;
  /** Disable multi-word wrapping when rendering per-character spans */
  style?: React.CSSProperties;
}

/**
 * Shared leaf-character ChromeText component (Fix 1):
 * - Applies background-clip: text ONLY on leaf character spans (display: inline-block).
 * - Zero filter / text-shadow / backdrop-filter / mix-blend-mode / will-change on clipped spans
 *   so Chromium and Safari never rasterize translucent gray backing rectangles.
 * - Renders soft lavender glow on a separate aria-hidden duplicate layer behind it.
 */
export function ChromeText({
  text,
  className = '',
  as: Tag = 'span',
  charClassName = '',
  glowClassName = '',
  nowrap = false,
  style,
}: ChromeTextProps) {
  const words = text.split(' ');

  return (
    <Tag
      className={`relative inline-block ${nowrap ? 'whitespace-nowrap' : ''} ${className}`}
      style={{ isolation: 'isolate', background: 'transparent', ...style }}
    >
      {/* Separate behind-text soft glow layer (no background-clip:text) */}
      <span
        aria-hidden="true"
        className={`pointer-events-none select-none absolute inset-0 ${nowrap ? 'whitespace-nowrap' : ''} ${glowClassName}`}
        style={{
          color: 'rgba(180, 180, 255, 0.55)',
          filter: 'blur(18px)',
          zIndex: 0,
        }}
      >
        {text}
      </span>

      {/* Foreground leaf-character spans with clean gradient clip */}
      <span className="relative z-10 inline-block" style={{ background: 'transparent' }}>
        {words.map((word, wIdx) => (
          <span
            key={wIdx}
            className="inline-block whitespace-nowrap"
            style={{ background: 'transparent' }}
          >
            {word.split('').map((ch, cIdx) => (
              <span
                key={cIdx}
                className={`chrome-leaf inline-block ${charClassName}`}
              >
                {ch}
              </span>
            ))}
            {wIdx < words.length - 1 ? '\u00A0' : ''}
          </span>
        ))}
      </span>
    </Tag>
  );
}
