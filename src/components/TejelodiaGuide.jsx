import { useEffect, useRef, useState } from 'react';
import MagneticAuroraButton from './MagneticAuroraButton';

const DRIVE_URL =
  'https://drive.google.com/file/d/1z9aNIuYcE3RfPYorC6CL8XDp6XaZ4kJH/view?usp=sharing';

const GUIDE_VIDEO_URL = `${import.meta.env.BASE_URL}tejelodia-video-web.mp4`;
const GUIDE_POSTER_URL = `${import.meta.env.BASE_URL}tejelodia-poster.jpg`;

export default function TejelodiaGuide({ onStartCandle }) {
  const videoRef = useRef(null);
  const [blobUrl, setBlobUrl] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    let active = true;
    let objectUrl = '';

    fetch(GUIDE_VIDEO_URL)
      .then((res) => (res.ok ? res.blob() : Promise.reject(new Error('load failed'))))
      .then((blob) => {
        if (!active) return;
        objectUrl = URL.createObjectURL(blob);
        setBlobUrl(objectUrl);
      })
      .catch(() => {
        if (active) setBlobUrl(GUIDE_VIDEO_URL);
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
    <section className="guide-section" aria-label="Video presentación de Tejelodía">
      <div className="guide-card">
        <div className="guide-stage">
          <video
            ref={videoRef}
            src={blobUrl || undefined}
            poster={GUIDE_POSTER_URL}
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
            Tejelodía · Tu canción tejida
          </p>
          <h2 className="section-title">¿Cómo funciona Tejelodía?</h2>
          <p className="guide-desc">
            Dale play al video y descubre cómo encender tu velita navideña y transformar tus mejores deseos en un
            personaje amigurumi con un villancico personalizado.
          </p>

          <div className="guide-actions">
            <MagneticAuroraButton
              id="btn-play-guide"
              delayMs={0}
              disabled={!blobUrl}
              onClick={handleTogglePlay}
            >
              {!blobUrl ? 'Cargando video...' : isPlaying ? '⏸ Pausar video' : '▶ Ver video'}
            </MagneticAuroraButton>
            <MagneticAuroraButton
              id="btn-guide-start"
              variant="secondary"
              onClick={onStartCandle}
            >
              ✦ Enciende tu velita
            </MagneticAuroraButton>
          </div>
        </div>
      </div>
    </section>
  );
}
