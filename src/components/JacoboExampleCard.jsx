import { useEffect, useRef, useState } from 'react';
import MagneticAuroraButton from './MagneticAuroraButton';

const JACOBO_DRIVE_URL =
  'https://drive.google.com/file/d/1hdI-k6VH83L3lXEeWTOMMZANoD48bF7m/view?usp=sharing';

const JACOBO_VIDEO_URL = `${import.meta.env.BASE_URL}jacobo-ejemplo.mp4`;
const JACOBO_POSTER_URL = `${import.meta.env.BASE_URL}jacobo-poster.jpg`;

export default function JacoboExampleCard() {
  const videoRef = useRef(null);
  const [blobUrl, setBlobUrl] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    let active = true;
    let objectUrl = '';

    fetch(JACOBO_VIDEO_URL)
      .then((res) => (res.ok ? res.blob() : Promise.reject(new Error('load failed'))))
      .then((blob) => {
        if (!active) return;
        objectUrl = URL.createObjectURL(blob);
        setBlobUrl(objectUrl);
      })
      .catch(() => {
        if (active) setBlobUrl(JACOBO_VIDEO_URL);
      });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, []);

  const handleTogglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  };

  return (
    <section className="guide-section" style={{ marginTop: '1.75rem' }} aria-label="Ejemplo de Jacobo">
      <div className="guide-card">
        <div className="guide-stage">
          <video
            ref={videoRef}
            src={blobUrl || undefined}
            poster={JACOBO_POSTER_URL}
            controls
            playsInline
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onEnded={() => setIsPlaying(false)}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block',
              background: '#0b1628',
            }}
          />
        </div>

        <div className="guide-content">
          <p className="hero-kicker" style={{ marginTop: 0 }}>
            Ejemplo real · Tejelodía
          </p>
          <h2 className="section-title">Un regalo lleno de luz</h2>
          <p className="guide-desc">
            Este es un ejemplo que se hizo para Jacobo, de parte de su mamá, mira qué lindo quedó.
          </p>

          <div className="guide-actions">
            <MagneticAuroraButton
              id="btn-play-jacobo"
              delayMs={0}
              disabled={!blobUrl}
              onClick={handleTogglePlay}
            >
              {!blobUrl ? 'Cargando...' : isPlaying ? '⏸ Pausar ejemplo' : '▶ Ver ejemplo de Jacobo'}
            </MagneticAuroraButton>
          </div>
        </div>
      </div>
    </section>
  );
}
