import { useRef, useState } from 'react';
import CandleFlame from './CandleFlame';
import MagneticAuroraButton from './MagneticAuroraButton';

const INITIAL_FORM = {
  senderName: '',
  senderGender: '',
  senderEmail: '',
  intention: '',
  recipientName: '',
  recipientGender: '',
  recipientEmail: '',
  recipientPhoto: '',
  recipientPhotoName: '',
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_INTENTION_WORDS = 18;

const countWords = (text) => {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
};

const limitToWords = (text, maxWords) => {
  const matches = [...text.matchAll(/\S+/g)];
  if (matches.length <= maxWords) return text;
  const cutoff = matches[maxWords - 1].index + matches[maxWords - 1][0].length;
  return text.slice(0, cutoff);
};

export default function CandleForm({ onSubmit, onCancel }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const fileInputRef = useRef(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    const nextValue =
      name === 'intention' ? limitToWords(value, MAX_INTENTION_WORDS) : value;
    setForm((prev) => ({ ...prev, [name]: nextValue }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrors((prev) => ({
        ...prev,
        recipientPhoto: 'Por favor selecciona un archivo de imagen válido (JPG, PNG, WEBP).',
      }));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({
        ...prev,
        recipientPhoto: reader.result,
        recipientPhotoFile: file,
        recipientPhotoName: file.name,
      }));
      setErrors((prev) => ({ ...prev, recipientPhoto: '' }));
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = (e) => {
    e.stopPropagation();
    setForm((prev) => ({
      ...prev,
      recipientPhoto: '',
      recipientPhotoFile: null,
      recipientPhotoName: '',
    }));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.senderName.trim()) {
      nextErrors.senderName = 'Ingresa tu nombre.';
    }
    if (!form.senderGender) {
      nextErrors.senderGender = 'Selecciona un género.';
    }
    if (!EMAIL_REGEX.test(form.senderEmail.trim())) {
      nextErrors.senderEmail = 'Ingresa un correo electrónico válido.';
    }
    if (!form.recipientName.trim()) {
      nextErrors.recipientName = 'Ingresa el nombre de la persona que recibe.';
    }
    if (!form.recipientGender) {
      nextErrors.recipientGender = 'Selecciona un género.';
    }
    if (!EMAIL_REGEX.test(form.recipientEmail.trim())) {
      nextErrors.recipientEmail = 'Ingresa el correo válido de quien recibe.';
    }
    const wordCount = countWords(form.intention);
    if (!form.intention.trim() || form.intention.trim().length < 5) {
      nextErrors.intention = 'Escribe una intención o deseo de al menos 5 caracteres.';
    } else if (wordCount > MAX_INTENTION_WORDS) {
      nextErrors.intention = `La intención no puede superar las ${MAX_INTENTION_WORDS} palabras.`;
    }
    if (!form.recipientPhoto) {
      nextErrors.recipientPhoto = 'Carga una foto de la persona a quien va dirigida la intención.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      id: Date.now().toString(),
      senderName: form.senderName.trim(),
      senderGender: form.senderGender,
      senderEmail: form.senderEmail.trim(),
      recipientName: form.recipientName.trim(),
      recipientGender: form.recipientGender,
      recipientEmail: form.recipientEmail.trim(),
      intention: form.intention.trim(),
      recipientPhoto: form.recipientPhoto,
      recipientPhotoFile: form.recipientPhotoFile,
      createdAt: new Date().toLocaleDateString('es-ES', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
    });
  };

  return (
    <section className="form-layout" aria-label="Formulario para encender una velita">
      <div className="form-card">
        <div className="form-header">
          <h1>Enciende una velita</h1>
          <p>Completa los datos para dedicar tu luz y enviar esta intención especial.</p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="senderName">Nombre del remitente</label>
              <input
                id="senderName"
                name="senderName"
                type="text"
                placeholder="Ej. María González"
                value={form.senderName}
                onChange={handleChange}
                required
              />
              {errors.senderName && <span className="field-error">{errors.senderName}</span>}
            </div>

            <div className="field">
              <label htmlFor="senderGender">Género</label>
              <select
                id="senderGender"
                name="senderGender"
                value={form.senderGender}
                onChange={handleChange}
                required
              >
                <option value="">Selecciona género</option>
                <option value="Femenino">Femenino</option>
                <option value="Masculino">Masculino</option>
              </select>
              {errors.senderGender && <span className="field-error">{errors.senderGender}</span>}
            </div>

            <div className="field full">
              <label htmlFor="senderEmail">Correo electrónico del remitente</label>
              <input
                id="senderEmail"
                name="senderEmail"
                type="email"
                placeholder="maria@ejemplo.com"
                value={form.senderEmail}
                onChange={handleChange}
                required
              />
              {errors.senderEmail && <span className="field-error">{errors.senderEmail}</span>}
            </div>

            <div className="field">
              <label htmlFor="recipientName">Nombre de la persona a quien va dirigido</label>
              <input
                id="recipientName"
                name="recipientName"
                type="text"
                placeholder="Ej. Carlos Mendoza"
                value={form.recipientName}
                onChange={handleChange}
                required
              />
              {errors.recipientName && <span className="field-error">{errors.recipientName}</span>}
            </div>

            <div className="field">
              <label htmlFor="recipientGender">Género</label>
              <select
                id="recipientGender"
                name="recipientGender"
                value={form.recipientGender}
                onChange={handleChange}
                required
              >
                <option value="">Selecciona género</option>
                <option value="Femenino">Femenino</option>
                <option value="Masculino">Masculino</option>
              </select>
              {errors.recipientGender && <span className="field-error">{errors.recipientGender}</span>}
            </div>

            <div className="field full">
              <label htmlFor="recipientEmail">Mail de la persona que recibe</label>
              <input
                id="recipientEmail"
                name="recipientEmail"
                type="email"
                placeholder="carlos@ejemplo.com"
                value={form.recipientEmail}
                onChange={handleChange}
                required
              />
              {errors.recipientEmail && <span className="field-error">{errors.recipientEmail}</span>}
            </div>

            <div className="field full">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '0.5rem' }}>
                <label htmlFor="intention">Intención de la velita o deseo</label>
                <span
                  style={{
                    fontSize: '0.78rem',
                    color: countWords(form.intention) >= MAX_INTENTION_WORDS ? 'var(--amber-core)' : 'var(--text-muted)',
                  }}
                >
                  {countWords(form.intention)} / {MAX_INTENTION_WORDS} palabras
                </span>
              </div>
              <textarea
                id="intention"
                name="intention"
                placeholder="Escribe tu deseo, oración o mensaje de luz (máximo 18 palabras)..."
                value={form.intention}
                onChange={handleChange}
                required
              />
              {errors.intention && <span className="field-error">{errors.intention}</span>}
            </div>

            <div className="field full">
              <label htmlFor="recipientPhoto">Foto de la persona a quien va dirigida la intención</label>
              <div
                className="upload-zone"
                role="button"
                tabIndex={0}
                onClick={() => fileInputRef.current?.click()}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
              >
                <input
                  ref={fileInputRef}
                  id="recipientPhoto"
                  name="recipientPhoto"
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  hidden
                />
                {form.recipientPhoto ? (
                  <div className="upload-preview">
                    <img src={form.recipientPhoto} alt="Vista previa de la persona" />
                    <div className="upload-actions">
                      <span>{form.recipientPhotoName || 'Foto cargada'}</span>
                      <button
                        type="button"
                        className="btn-text-danger"
                        onClick={handleRemovePhoto}
                      >
                        Quitar foto
                      </button>
                    </div>
                  </div>
                ) : (
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                    Haz clic aquí para cargar una foto (JPG, PNG o WEBP)
                  </p>
                )}
              </div>
              {errors.recipientPhoto && <span className="field-error">{errors.recipientPhoto}</span>}
            </div>
          </div>

          <div className="form-actions">
            <MagneticAuroraButton id="btn-cancel-form" variant="secondary" onClick={onCancel}>
              Volver
            </MagneticAuroraButton>
            <MagneticAuroraButton id="btn-submit-candle" type="submit">
              ✦ Encender y enviar velita
            </MagneticAuroraButton>
          </div>
        </form>
      </div>

      <aside className="preview-card" aria-label="Vista previa de la velita">
        <span className="preview-label">Vista previa</span>
        <CandleFlame small />
        {form.recipientPhoto && (
          <img
            src={form.recipientPhoto}
            alt={form.recipientName || 'Destinatario'}
            className="preview-photo"
          />
        )}
        <h2 className="preview-recipient">
          {form.recipientName.trim() ? `Para ${form.recipientName.trim()}` : 'Para alguien especial'}
        </h2>
        <p className="preview-intention">
          “{form.intention.trim() || 'Tu intención o deseo aparecerá aquí...'}”
        </p>
        <span className="preview-sender">
          Con luz de: {form.senderName.trim() || 'Tu nombre'}
        </span>
      </aside>
    </section>
  );
}
