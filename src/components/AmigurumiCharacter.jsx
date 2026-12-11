export default function AmigurumiCharacter({ variant = 'santa', size = 110 }) {
  const palettes = {
    santa: {
      hat: '#c92a2a',
      body: '#b92b27',
      scarf: '#1f6f43',
      skin: '#f2d3b3',
      label: 'Papá Noel Amigurumi',
    },
    elf: {
      hat: '#1f6f43',
      body: '#2b8a57',
      scarf: '#c92a2a',
      skin: '#f5d7b8',
      label: 'Duende Amigurumi',
    },
    snowman: {
      hat: '#243b55',
      body: '#f4f6f8',
      scarf: '#c92a2a',
      skin: '#f9fbfd',
      label: 'Muñeco de Nieve Amigurumi',
    },
  };

  const p = palettes[variant] || palettes.santa;

  return (
    <svg
      width={size}
      height={size * 1.15}
      viewBox="0 0 120 138"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={p.label}
      style={{ filter: 'drop-shadow(0 10px 18px rgba(0,0,0,0.4))' }}
    >
      {/* Body */}
      <ellipse cx="60" cy="98" rx="30" ry="32" fill={p.body} />
      {/* Knitted stitch pattern */}
      <path
        d="M36 104 Q60 112 84 104"
        stroke="#fff8eb"
        strokeWidth="3"
        strokeDasharray="4 4"
        strokeLinecap="round"
      />
      {/* Scarf */}
      <rect x="34" y="68" width="52" height="12" rx="6" fill={p.scarf} />
      <rect x="68" y="74" width="11" height="22" rx="5" fill={p.scarf} />

      {/* Head */}
      <circle cx="60" cy="46" r="28" fill={p.skin} />

      {/* Hat */}
      <path d="M33 34 Q60 -6 88 32 Z" fill={p.hat} />
      <rect x="31" y="28" width="58" height="10" rx="5" fill="#ffffff" />
      <circle cx="84" cy="12" r="7" fill="#ffffff" />

      {/* Eyes */}
      <circle cx="50" cy="46" r="3.2" fill="#231814" />
      <circle cx="70" cy="46" r="3.2" fill="#231814" />
      {/* Rosy cheeks */}
      <circle cx="42" cy="53" r="4.5" fill="rgba(232, 102, 102, 0.45)" />
      <circle cx="78" cy="53" r="4.5" fill="rgba(232, 102, 102, 0.45)" />
      {/* Smile / Nose */}
      {variant === 'snowman' ? (
        <polygon points="60,48 72,52 60,55" fill="#ff8c24" />
      ) : (
        <path
          d="M55 54 Q60 58 65 54"
          stroke="#5c3a2e"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}
