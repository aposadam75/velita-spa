import { useEffect, useRef, useState } from 'react';
import MagneticAuroraButton from './MagneticAuroraButton';

const DURATION_MS = 9000; // 9 seconds (max 10s)

function buildCarolLines(candle) {
  return [
    `♪ Brilla la noche de Navidad, ${candle.recipientName} ♪`,
    `♪ "${candle.intention}" ♪`,
    `♪ Con todo el cariño de ${candle.senderName} ♪`,
  ];
}

export default function AmigurumiVideoGenerator({ candle }) {
  const canvasRef = useRef(null);
  const [status, setStatus] = useState('idle'); // 'idle' | 'generating' | 'ready' | 'error'
  const [progress, setProgress] = useState(0);
  const [videoUrl, setVideoUrl] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    return () => {
      if (videoUrl) URL.revokeObjectURL(videoUrl);
    };
  }, [videoUrl]);

  const generateVideo = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (typeof MediaRecorder === 'undefined' || !canvas.captureStream) {
      setStatus('error');
      setErrorMsg('Tu navegador no soporta la grabación de video en canvas.');
      return;
    }

    setStatus('generating');
    setProgress(0);
    setErrorMsg('');
    if (videoUrl) {
      URL.revokeObjectURL(videoUrl);
      setVideoUrl('');
    }

    // Load uploaded photo if available
    let userImg = null;
    if (candle.recipientPhoto) {
      userImg = await new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = candle.recipientPhoto;
      });
    }

    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    const carolTitle = `Villancico de Luz para ${candle.recipientName}`;
    const carolLines = buildCarolLines(candle);

    const snowflakes = Array.from({ length: 45 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: 1.5 + Math.random() * 2.5,
      speed: 0.6 + Math.random() * 1.4,
      drift: (Math.random() - 0.5) * 0.5,
    }));

    const stream = canvas.captureStream(30);
    const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
      ? 'video/webm;codecs=vp9'
      : 'video/webm';
    const recorder = new MediaRecorder(stream, { mimeType });
    const chunks = [];

    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };

    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: mimeType });
      const url = URL.createObjectURL(blob);
      setVideoUrl(url);
      setStatus('ready');
      setProgress(100);
    };

    recorder.start();
    const startTime = performance.now();

    const drawFrame = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(elapsed / DURATION_MS, 1);
      setProgress(Math.round(t * 100));

      // 1. Christmas night sky background
      const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
      bgGrad.addColorStop(0, '#0b1628');
      bgGrad.addColorStop(0.6, '#14243b');
      bgGrad.addColorStop(1, '#1d1215');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      // Soft golden moon/glow
      const moonGrad = ctx.createRadialGradient(W * 0.82, H * 0.18, 8, W * 0.82, H * 0.18, 90);
      moonGrad.addColorStop(0, 'rgba(255, 232, 165, 0.35)');
      moonGrad.addColorStop(1, 'rgba(255, 232, 165, 0)');
      ctx.fillStyle = moonGrad;
      ctx.fillRect(0, 0, W, H);

      // Christmas trees silhouette
      const drawTree = (tx, ty, scale) => {
        ctx.fillStyle = '#0f2b1e';
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.moveTo(tx, ty - (75 - i * 18) * scale);
          ctx.lineTo(tx - (36 + i * 10) * scale, ty - (20 - i * 18) * scale);
          ctx.lineTo(tx + (36 + i * 10) * scale, ty - (20 - i * 18) * scale);
          ctx.closePath();
          ctx.fill();
        }
      };
      drawTree(95, H - 70, 1.1);
      drawTree(W - 95, H - 70, 1.0);

      // Snowflakes
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      snowflakes.forEach((s) => {
        s.y += s.speed;
        s.x += s.drift;
        if (s.y > H) {
          s.y = -5;
          s.x = Math.random() * W;
        }
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      });

      // 2. Carol Title at top
      ctx.fillStyle = '#ffd670';
      ctx.font = '600 22px "Cormorant Garamond", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(carolTitle, W / 2, 38);

      // 3. Amigurumi Character (centered, gentle bounce)
      const bounce = Math.sin(elapsed * 0.004) * 4;
      const cx = W / 2;
      const cy = H * 0.48 + bounce;

      // Body (red Christmas sweater)
      ctx.fillStyle = '#b92b27';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 56, 46, 52, 0, 0, Math.PI * 2);
      ctx.fill();

      // White knitted trim on sweater
      ctx.strokeStyle = '#f8f0e3';
      ctx.lineWidth = 4;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(cx - 38, cy + 72);
      ctx.lineTo(cx + 38, cy + 72);
      ctx.stroke();
      ctx.setLineDash([]);

      // Green scarf
      ctx.fillStyle = '#1f6f43';
      ctx.beginPath();
      ctx.roundRect(cx - 36, cy + 16, 72, 16, 8);
      ctx.fill();

      // Head (warm yarn base)
      ctx.fillStyle = '#f2d3b3';
      ctx.beginPath();
      ctx.arc(cx, cy - 22, 46, 0, Math.PI * 2);
      ctx.fill();

      // User's uploaded photo inside amigurumi face
      if (userImg) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy - 22, 37, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(userImg, cx - 37, cy - 59, 74, 74);
        ctx.restore();
      } else {
        // Cute amigurumi eyes & cheeks
        ctx.fillStyle = '#241812';
        ctx.beginPath();
        ctx.arc(cx - 15, cy - 24, 4.5, 0, Math.PI * 2);
        ctx.arc(cx + 15, cy - 24, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(235, 110, 110, 0.5)';
        ctx.beginPath();
        ctx.arc(cx - 24, cy - 14, 6, 0, Math.PI * 2);
        ctx.arc(cx + 24, cy - 14, 6, 0, Math.PI * 2);
        ctx.fill();
      }

      // Santa Hat
      ctx.fillStyle = '#c92a2a';
      ctx.beginPath();
      ctx.moveTo(cx - 42, cy - 50);
      ctx.quadraticCurveTo(cx, cy - 115, cx + 46, cy - 55);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(cx - 45, cy - 58, 90, 14, 7);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx + 38, cy - 82, 10, 0, Math.PI * 2);
      ctx.fill();

      // Right arm holding lit candle
      ctx.strokeStyle = '#b92b27';
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx + 38, cy + 42);
      ctx.lineTo(cx + 68, cy + 26);
      ctx.stroke();

      // Candle in hand
      const kx = cx + 70;
      const ky = cy + 8;
      ctx.fillStyle = '#fff3d6';
      ctx.fillRect(kx - 6, ky, 12, 26);
      const flicker = Math.sin(elapsed * 0.02) * 2;
      ctx.fillStyle = '#ffae2b';
      ctx.beginPath();
      ctx.ellipse(kx + flicker * 0.3, ky - 8, 5, 9, 0, 0, Math.PI * 2);
      ctx.fill();

      // 4. Character Name (recipientName)
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(candle.recipientName, cx, cy + 126);

      // 5. Carol Lyrics Subtitle Bar
      ctx.fillStyle = 'rgba(10, 14, 22, 0.72)';
      ctx.fillRect(0, H - 64, W, 64);

      const lineIndex = Math.min(Math.floor(t * carolLines.length), carolLines.length - 1);
      ctx.fillStyle = '#ffe599';
      ctx.font = 'italic 16px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(carolLines[lineIndex], W / 2, H - 26, W - 40);

      if (elapsed < DURATION_MS) {
        requestAnimationFrame(drawFrame);
      } else {
        recorder.stop();
      }
    };

    requestAnimationFrame(drawFrame);
  };

  return (
    <div style={{ width: '100%', marginTop: '1rem', textAlign: 'center' }}>
      <canvas
        ref={canvasRef}
        width={640}
        height={380}
        style={{ display: 'none' }}
      />

      {status === 'idle' && (
        <MagneticAuroraButton
          id="btn-generate-video"
          delayMs={200}
          onClick={generateVideo}
        >
          ✦ Generar video navideño (9s)
        </MagneticAuroraButton>
      )}

      {status === 'generating' && (
        <div style={{ color: 'var(--amber-core)', fontSize: '0.95rem', fontWeight: 600 }}>
          Creando video de amigurumi navideño... {progress}%
        </div>
      )}

      {status === 'error' && (
        <p className="field-error">{errorMsg}</p>
      )}

      {status === 'ready' && videoUrl && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.85rem' }}>
          <video
            src={videoUrl}
            controls
            autoPlay
            loop
            style={{
              width: '100%',
              maxWidth: '420px',
              borderRadius: '14px',
              border: '1px solid var(--amber-border)',
            }}
          />
        </div>
      )}
    </div>
  );
}
