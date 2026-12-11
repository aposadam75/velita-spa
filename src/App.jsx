import { useEffect, useState } from 'react';
import AmigurumiVideoGenerator from './components/AmigurumiVideoGenerator';
import CandleFlame from './components/CandleFlame';
import CandleForm from './components/CandleForm';
import ChristmasMusicPlayer from './components/ChristmasMusicPlayer';
import FarolitosBackground from './components/FarolitosBackground';
import JacoboExampleCard from './components/JacoboExampleCard';
import MagneticAuroraButton from './components/MagneticAuroraButton';
import TejelodiaGuide from './components/TejelodiaGuide';

const STORAGE_KEY = 'velitas_altar_v2';

const BASE = import.meta.env.BASE_URL;

const AMIGURUMI_CANDLES = [
  `${BASE}amigurumi-candle.jpg`,
  `${BASE}amigurumi-candle-green.jpg`,
  `${BASE}amigurumi-candle-red.jpg`,
  `${BASE}amigurumi-candle-gold.jpg`,
];

const INITIAL_CANDLES = [
  {
    id: 'seed-jacobo',
    senderName: 'Tu mamá',
    senderEmail: 'mama@tejelodia.com',
    recipientName: 'Jacobo',
    recipientEmail: 'jacobo@tejelodia.com',
    intention:
      'Que esta velita ilumine siempre tu camino, llene tu corazón de alegría y te recuerde cuánto te ama tu mamá esta Navidad.',
    recipientPhoto: `${BASE}jacobo-poster.jpg`,
    createdAt: 'Hoy',
  },
  {
    id: 'seed-1',
    senderName: 'Lucía Fernández',
    senderEmail: 'lucia@ejemplo.com',
    recipientName: 'Abuela Elena',
    recipientEmail: 'elena@ejemplo.com',
    intention: 'Por tu salud, tu alegría y muchos años más compartiendo tus historias.',
    recipientPhoto: '',
    createdAt: 'Hoy',
  },
  {
    id: 'seed-2',
    senderName: 'Andrés Morales',
    senderEmail: 'andres@ejemplo.com',
    recipientName: 'Sofía Morales',
    recipientEmail: 'sofia@ejemplo.com',
    intention: 'Mucha fuerza y claridad en esta nueva etapa que comienzas.',
    recipientPhoto: '',
    createdAt: 'Hoy',
  },
];

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export default function App() {
  const [view, setView] = useState('home'); // 'home' | 'history' | 'form' | 'lit'
  const [candles, setCandles] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : INITIAL_CANDLES;
    } catch {
      return INITIAL_CANDLES;
    }
  });
  const [lastLitCandle, setLastLitCandle] = useState(null);
  const [paid, setPaid] = useState(false);
  const [selectedCandle, setSelectedCandle] = useState(null);
  const [apiVideo, setApiVideo] = useState({ status: 'idle', url: '', error: '' });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(candles));
    } catch {
      // Ignore storage quota errors
    }
  }, [candles]);

  const handleCandleSubmit = async (newCandle) => {
    const { recipientPhotoFile, ...candleForStorage } = newCandle;
    setCandles((prev) => [candleForStorage, ...prev]);
    setLastLitCandle(candleForStorage);
    setPaid(false);
    setView('lit');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (!recipientPhotoFile) return;

    setApiVideo({ status: 'loading', url: '', error: '' });
    try {
      const formData = new FormData();
      formData.append('foto', recipientPhotoFile);
      formData.append('senderName', newCandle.senderName);
      formData.append('senderEmail', newCandle.senderEmail);
      formData.append('recipientName', newCandle.recipientName);
      formData.append('recipientGender', newCandle.recipientGender);
      formData.append('recipientEmail', newCandle.recipientEmail);
      formData.append('intention', newCandle.intention);

      const res = await fetch(`${API_URL}/api/velita/generar`, {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || 'Error al generar el video en FastAPI.');
      }
      setApiVideo({
        status: 'ready',
        url: `${API_URL}${data.videoUrl}`,
        error: '',
      });
    } catch (err) {
      setApiVideo({
        status: 'error',
        url: '',
        error: err.message || 'No se pudo conectar con la API de FastAPI.',
      });
    }
  };

  return (
    <div className="app-shell">
      <FarolitosBackground />
      <ChristmasMusicPlayer />
      <header className="site-header">
        <button
          type="button"
          className="header-banner-btn"
          onClick={() => setView('home')}
          aria-label="Ir al inicio de Tejelodía"
        >
          <img
            src={`${BASE}banner-header.jpg`}
            alt="Tejelodía — Cabecera"
            className="header-banner-img"
          />
        </button>

        <nav className="header-nav" aria-label="Navegación principal">
          <MagneticAuroraButton
            id="nav-light"
            variant="nav"
            className={view === 'form' ? 'is-active-nav' : ''}
            delayMs={180}
            onClick={() => setView('form')}
          >
            Enciende tu velita
          </MagneticAuroraButton>
          <MagneticAuroraButton
            id="nav-history"
            variant="nav"
            className={view === 'history' ? 'is-active-nav' : ''}
            delayMs={180}
            onClick={() => setView('history')}
          >
            Historia
          </MagneticAuroraButton>
        </nav>
      </header>

      <main className="main-content">
        {view === 'home' && (
          <>
            <TejelodiaGuide onStartCandle={() => setView('form')} />

            <JacoboExampleCard />

            <section className="altar-section" aria-label="Altar de velitas encendidas">
              <div className="altar-header-harmonious">
                <img
                  src={`${BASE}virgenaltar.jpg`}
                  alt="Altar de intenciones"
                  className="altar-header-logo"
                  style={{ borderRadius: '18px' }}
                />
                <span className="altar-header-divider" aria-hidden="true" />
                <span className="altar-header-count">
                  ✦ {candles.length} {candles.length === 1 ? 'velita encendida' : 'velitas encendidas'} ✦
                </span>
              </div>

              <div className="altar-candles-grid">
                {candles.map((candle, index) => {
                  const candleImg = AMIGURUMI_CANDLES[index % AMIGURUMI_CANDLES.length];
                  return (
                    <article
                      key={candle.id}
                      className="amigurumi-candle-item"
                      role="button"
                      tabIndex={0}
                      onClick={() => setSelectedCandle({ ...candle, candleImg })}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedCandle({ ...candle, candleImg });
                        }
                      }}
                      aria-label={`Ver intención de la velita para ${candle.recipientName}`}
                    >
                      <div className="amigurumi-candle-figure">
                        <img
                          src={candleImg}
                          alt={`Velita amigurumi encendida para ${candle.recipientName}`}
                        />
                        <span className="amigurumi-candle-glow" aria-hidden="true" />
                      </div>
                      <span className="amigurumi-candle-name">Para {candle.recipientName}</span>
                    </article>
                  );
                })}
              </div>

              {selectedCandle && (
                <div
                  className="intention-modal-backdrop"
                  role="dialog"
                  aria-modal="true"
                  aria-label={`Intención para ${selectedCandle.recipientName}`}
                  onClick={() => setSelectedCandle(null)}
                >
                  <div
                    className="intention-modal-card"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <img
                      src={selectedCandle.candleImg}
                      alt={`Velita amigurumi para ${selectedCandle.recipientName}`}
                      className="intention-modal-candle"
                    />
                    <div className="candle-card-top" style={{ justifyContent: 'center' }}>
                      {selectedCandle.recipientPhoto ? (
                        <img
                          src={selectedCandle.recipientPhoto}
                          alt={selectedCandle.recipientName}
                          className="recipient-avatar"
                        />
                      ) : (
                        <div className="recipient-avatar-placeholder" aria-hidden="true">
                          {selectedCandle.recipientName.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div className="candle-card-meta" style={{ textAlign: 'left' }}>
                        <h3>Para {selectedCandle.recipientName}</h3>
                        <span>De {selectedCandle.senderName}</span>
                      </div>
                    </div>
                    <p className="candle-card-wish">“{selectedCandle.intention}”</p>
                    <span className="section-count">Encendida con luz · {selectedCandle.createdAt}</span>
                    <MagneticAuroraButton
                      id="btn-close-intention"
                      variant="secondary"
                      delayMs={150}
                      onClick={() => setSelectedCandle(null)}
                    >
                      Cerrar
                    </MagneticAuroraButton>
                  </div>
                </div>
              )}
            </section>
          </>
        )}

        {view === 'history' && (
          <article className="form-card" style={{ maxWidth: '820px', margin: '0 auto' }}>
            <p className="hero-kicker" style={{ marginTop: 0 }}>
              Tradición Colombiana · 7 y 8 de diciembre
            </p>
            <h1
              className="hero-title"
              style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', margin: '0.5rem 0 1.5rem', maxWidth: 'none' }}
            >
              Historia del Día de las Velitas en Colombia
            </h1>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem', color: 'var(--text-secondary)', fontSize: '1.02rem' }}>
              <p>
                El Día de las Velitas nació el 8 de diciembre de 1854, cuando el papa Pío IX proclamó el dogma de la
                Inmaculada Concepción de la Virgen María mediante la bula <em>Ineffabilis Deus</em>. Aquella noche,
                miles de fieles en Roma y en distintas partes del mundo encendieron velas, antorchas y lámparas de
                aceite en ventanas, balcones y plazas públicas como símbolo de fe y vigilia.
              </p>

              <p>
                Con el paso de las décadas, Colombia abrazó esa vigilia en la noche del 7 de diciembre hasta
                convertirla en el punto de partida oficial de la Navidad. Aunque conserva su raíz religiosa, la
                celebración evolucionó hacia un ritual cultural profundamente familiar: vecinos y familias enteras
                salen a los andenes, parques y terrazas para iluminar las calles mientras piden deseos, agradecen por
                el año que termina y dedican cada llama a quienes aman o a quienes ya no están.
              </p>

              <p style={{ color: 'var(--text-primary)', fontWeight: 600, marginTop: '0.5rem' }}>
                A lo largo del país, la tradición ha tomado matices propios que la hacen única:
              </p>

              <div className="confirmation-details" style={{ gap: '1rem' }}>
                <div>
                  <strong>Quimbaya (Quindío):</strong> Desde 1982 celebra el Festival de Velas y Faroles, reconocido
                  como patrimonio cultural, donde cuadras enteras se transforman en galerías iluminadas con miles de
                  faroles artesanales hechos con materiales reciclables y papel de colores.
                </div>
                <div>
                  <strong>Barranquilla y la región Caribe:</strong> La tradición tiene su momento cumbre en la
                  madrugada del 8 de diciembre, alrededor de las tres de la mañana, cuando las familias salen al
                  frente de sus casas bajo la brisa decembrina, acompañadas de música tropical y el aroma del café
                  recién colado.
                </div>
                <div>
                  <strong>Bogotá y el interior del país:</strong> Los andenes se cubren de caminos de cera derretida
                  y faroles de papel celofán, mientras los parques se llenan de alumbrados, villancicos, natilla y
                  buñuelos compartidos en comunidad.
                </div>
              </div>
            </div>

            <div className="confirmation-actions" style={{ marginTop: '2rem' }}>
              <MagneticAuroraButton id="btn-history-light" onClick={() => setView('form')}>
                ✦ Encender una velita
              </MagneticAuroraButton>
              <MagneticAuroraButton id="btn-history-altar" variant="secondary" onClick={() => setView('home')}>
                Volver al altar
              </MagneticAuroraButton>
            </div>
          </article>
        )}

        {view === 'form' && (
          <CandleForm
            onSubmit={handleCandleSubmit}
            onCancel={() => setView('home')}
          />
        )}

        {view === 'lit' && lastLitCandle && (
          <section className="confirmation-card" aria-label="Confirmación de velita encendida">
            <CandleFlame />
            {lastLitCandle.recipientPhoto && (
              <img
                src={lastLitCandle.recipientPhoto}
                alt={lastLitCandle.recipientName}
                className="preview-photo"
              />
            )}
            <h1>¡Tu velita ya está encendida!</h1>
            <p className="confirmation-subtitle">
              Hemos encendido esta luz en el altar para <strong>{lastLitCandle.recipientName}</strong> y
              preparamos la notificación para <strong>{lastLitCandle.recipientEmail}</strong>.
            </p>

            <div className="confirmation-details">
              <div>
                <strong>De:</strong> {lastLitCandle.senderName} ({lastLitCandle.senderEmail})
              </div>
              <div>
                <strong>Para:</strong> {lastLitCandle.recipientName} ({lastLitCandle.recipientEmail})
              </div>
              <div>
                <strong>Intención:</strong> “{lastLitCandle.intention}”
              </div>
            </div>

            {apiVideo.status === 'loading' && (
              <p style={{ color: 'var(--amber-core)', fontWeight: 600 }}>
                Generando tu video con Gemini 1.2 Omni Flash en Vertex AI...
              </p>
            )}

            {apiVideo.status === 'ready' && apiVideo.url && (
              <video
                src={apiVideo.url}
                controls
                autoPlay
                playsInline
                style={{
                  width: '100%',
                  maxWidth: '320px',
                  borderRadius: '14px',
                  border: '1px solid var(--amber-border)',
                }}
              />
            )}

            {apiVideo.status === 'error' && (
              <p className="field-error">{apiVideo.error}</p>
            )}

            <AmigurumiVideoGenerator candle={lastLitCandle} />

            <div className="confirmation-actions">
              <MagneticAuroraButton
                id="btn-pay-candle"
                disabled={paid}
                delayMs={200}
                onClick={() => setPaid(true)}
              >
                {paid ? 'Pago realizado ✓' : '✦ Pagar velita ($5.00 USD)'}
              </MagneticAuroraButton>
              <MagneticAuroraButton
                id="btn-light-another"
                variant="secondary"
                onClick={() => setView('form')}
              >
                Encender otra velita
              </MagneticAuroraButton>
              <MagneticAuroraButton
                id="btn-view-altar"
                variant="secondary"
                onClick={() => setView('home')}
              >
                Ver el altar
              </MagneticAuroraButton>
            </div>
          </section>
        )}
      </main>

      <footer className="site-footer">
        Tejelodia — Espacio simbólico para compartir buenos deseos.
      </footer>
    </div>
  );
}
