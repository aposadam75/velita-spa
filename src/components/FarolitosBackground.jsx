import { useMemo } from 'react';

// Colores típicos de los faroles de papel de la Noche de Velitas (7 de diciembre, Colombia)
const LANTERN_COLORS = ['#e8423a', '#2fa35a', '#f4c430', '#fff1d6', '#f08a24', '#d8344f'];

// Generador pseudoaleatorio con semilla fija para que el fondo sea estable entre renders
function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

export default function FarolitosBackground() {
  const { glows, embers, lanterns, stars } = useMemo(() => {
    const rand = seeded(7);
    return {
      stars: Array.from({ length: 140 }, (_, i) => ({
        id: i,
        left: rand() * 100,
        // más densas arriba, se desvanecen hacia el horizonte
        top: Math.pow(rand(), 1.6) * 62,
        size: rand() < 0.88 ? 1 + rand() * 1.4 : 2.4 + rand() * 1.2,
        delay: rand() * 6,
        duration: 2 + rand() * 4,
        warm: rand() < 0.2,
      })),
      glows: Array.from({ length: 22 }, (_, i) => ({
        id: i,
        left: rand() * 100,
        top: 35 + rand() * 60,
        size: 40 + rand() * 120,
        color: LANTERN_COLORS[Math.floor(rand() * LANTERN_COLORS.length)],
        delay: rand() * 4,
        duration: 2.5 + rand() * 3,
      })),
      embers: Array.from({ length: 26 }, (_, i) => ({
        id: i,
        left: rand() * 100,
        size: 2 + rand() * 3,
        delay: rand() * 12,
        duration: 9 + rand() * 9,
        drift: (rand() - 0.5) * 80,
      })),
      lanterns: Array.from({ length: 16 }, (_, i) => ({
        id: i,
        color: LANTERN_COLORS[i % LANTERN_COLORS.length],
        scale: 0.75 + rand() * 0.45,
        delay: rand() * 3,
      })),
    };
  }, []);

  return (
    <div className="farolitos-bg" aria-hidden="true">
      <div className="starry-sky" />
      <div className="milky-way" />
      <div className="farolitos-veil" />

      <div className="stars">
        {stars.map((s) => (
          <span
            key={`s-${s.id}`}
            className={`star${s.warm ? ' warm' : ''}`}
            style={{
              left: `${s.left}%`,
              top: `${s.top}%`,
              width: s.size,
              height: s.size,
              animationDelay: `${s.delay}s`,
              animationDuration: `${s.duration}s`,
            }}
          />
        ))}
        <span className="shooting-star" style={{ top: '8%', left: '62%' }} />
        <span className="shooting-star" style={{ top: '22%', left: '28%', animationDelay: '7s' }} />
      </div>

      {embers.map((e) => (
        <span
          key={`e-${e.id}`}
          className="ember"
          style={{
            left: `${e.left}%`,
            width: e.size,
            height: e.size,
            '--drift': `${e.drift}px`,
            animationDelay: `${e.delay}s`,
            animationDuration: `${e.duration}s`,
          }}
        />
      ))}
    </div>
  );
}
