import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

const GLYPHS = ['✦', '❄', '★', '✧', '❅', '•'];
const COLORS = ['#ffd670', '#ff5a5f', '#3ddc84', '#ffffff', '#7ef0d0', '#ffb347'];

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * Botón con aurora animada, atracción magnética hacia el cursor,
 * brillo líquido que sigue al puntero y una explosión de destellos navideños al hacer clic.
 */
export default function MagneticAuroraButton({
  children,
  onClick,
  id,
  type = 'button',
  variant = 'primary', // 'primary' | 'secondary' | 'nav'
  className = '',
  disabled = false,
  href,
  download,
  strength = 0.28,
  delayMs = 260,
}) {
  const btnRef = useRef(null);
  const labelRef = useRef(null);
  const timers = useRef([]);
  const [bursts, setBursts] = useState([]);
  const [active, setActive] = useState(false);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const handleMove = useCallback(
    (e) => {
      const btn = btnRef.current;
      if (!btn || disabled || prefersReducedMotion()) return;
      const rect = btn.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;

      btn.style.transform = `translate(${dx * strength}px, ${dy * strength}px)`;
      if (labelRef.current) {
        labelRef.current.style.transform = `translate(${dx * strength * 0.35}px, ${dy * strength * 0.35}px)`;
      }

      btn.style.setProperty('--mx', `${((e.clientX - rect.left) / rect.width) * 100}%`);
      btn.style.setProperty('--my', `${((e.clientY - rect.top) / rect.height) * 100}%`);
    },
    [strength, disabled]
  );

  const handleEnter = () => {
    if (!disabled) setActive(true);
  };

  const handleLeave = () => {
    setActive(false);
    if (btnRef.current) btnRef.current.style.transform = '';
    if (labelRef.current) labelRef.current.style.transform = '';
  };

  const spawnBurst = (e) => {
    if (prefersReducedMotion()) return;
    const btn = btnRef.current;
    let x = e.clientX;
    let y = e.clientY;
    if (e.detail === 0 && btn) {
      const r = btn.getBoundingClientRect();
      x = r.left + r.width / 2;
      y = r.top + r.height / 2;
    }

    const burstId = `${Date.now()}-${Math.random()}`;
    const count = variant === 'nav' ? 20 : 32;
    const particles = Array.from({ length: count }, (_, i) => {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const distance = (variant === 'nav' ? 45 : 70) + Math.random() * 110;
      return {
        id: i,
        glyph: GLYPHS[Math.floor(Math.random() * GLYPHS.length)],
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        tx: Math.cos(angle) * distance,
        ty: Math.sin(angle) * distance,
        rot: (Math.random() - 0.5) * 540,
        size: 10 + Math.random() * 14,
        dur: 750 + Math.random() * 550,
      };
    });

    setBursts((prev) => [...prev, { id: burstId, x, y, particles }]);
    timers.current.push(
      setTimeout(() => setBursts((prev) => prev.filter((b) => b.id !== burstId)), 1500)
    );
  };

  const handleClick = (e) => {
    if (disabled) return;
    spawnBurst(e);

    if (href || type === 'submit') {
      onClick?.(e);
      return;
    }

    if (prefersReducedMotion() || delayMs <= 0) {
      onClick?.(e);
      return;
    }

    timers.current.push(setTimeout(() => onClick?.(e), delayMs));
  };

  const variantClass = variant !== 'primary' ? ` aurora-btn--${variant}` : '';
  const fullClass = `aurora-btn${variantClass}${active ? ' is-active' : ''}${disabled ? ' is-disabled' : ''}${className ? ` ${className}` : ''}`;

  const inner = (
    <>
      <span className="aurora-layer" aria-hidden="true" />
      <span className="aurora-liquid" aria-hidden="true" />
      <span className="aurora-sheen" aria-hidden="true" />
      <span ref={labelRef} className="aurora-label">
        {children}
      </span>
    </>
  );

  return (
    <>
      <span
        className={`magnetic-field${variant === 'nav' ? ' magnetic-field--compact' : ''}`}
        onPointerMove={handleMove}
        onPointerEnter={handleEnter}
        onPointerLeave={handleLeave}
      >
        {href ? (
          <a
            ref={btnRef}
            id={id}
            href={href}
            download={download}
            className={fullClass}
            onClick={handleClick}
            style={{ textDecoration: 'none' }}
          >
            {inner}
          </a>
        ) : (
          <button
            ref={btnRef}
            id={id}
            type={type}
            disabled={disabled}
            className={fullClass}
            onClick={handleClick}
          >
            {inner}
          </button>
        )}
      </span>

      {bursts.length > 0 &&
        createPortal(
          <div className="spark-layer" aria-hidden="true">
            {bursts.map((b) => (
              <div key={b.id} className="spark-origin" style={{ left: b.x, top: b.y }}>
                <span className="spark-ring" />
                <span className="spark-flash" />
                {b.particles.map((p) => (
                  <span
                    key={p.id}
                    className="spark"
                    style={{
                      color: p.color,
                      fontSize: p.size,
                      '--tx': `${p.tx}px`,
                      '--ty': `${p.ty}px`,
                      '--rot': `${p.rot}deg`,
                      animationDuration: `${p.dur}ms`,
                    }}
                  >
                    {p.glyph}
                  </span>
                ))}
              </div>
            ))}
          </div>,
          document.body
        )}
    </>
  );
}
