import { useEffect, useRef } from 'react';
import { X, UserRound, Camera } from 'lucide-react';
import { photoToJpeg } from './ai.js';
import { ACCESS } from './data.js';
import { ShapeTile } from './Shapes.jsx';

export function Modal({ title, subtitle, onClose, children, footer, wide }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={'modal' + (wide ? ' wide' : '')} role="dialog" aria-modal="true" aria-label={title}>
        <header className="modal-head">
          <div>
            <h2>{title}</h2>
            {subtitle && <p className="muted">{subtitle}</p>}
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </header>
        <div className="modal-body">{children}</div>
        {footer && <footer className="modal-foot">{footer}</footer>}
      </div>
    </div>
  );
}

export function Field({ label, hint, children, missing }) {
  return (
    <label className={'field' + (missing ? ' is-missing' : '')}>
      <span className="field-label">{label}{missing && <em> · missing</em>}</span>
      {children}
      {hint && <span className="field-hint">{hint}</span>}
    </label>
  );
}

export function Chip({ tone = 'neutral', children }) {
  return <span className={'chip chip-' + tone}>{children}</span>;
}

const TONES = { ok: 'ok', review: 'warn', overdue: 'warn', missing: 'alert' };
export const StatusChip = ({ status }) => <Chip tone={TONES[status.key]}>{status.label}</Chip>;

// A person's picture, or a neutral default icon when there isn't one.
export function Avatar({ name, photo, size = 36 }) {
  return (
    <span className={'avatar' + (photo ? ' has-photo' : '')} style={{ width: size, height: size }} title={name}>
      {photo ? <img src={photo} alt={name ? `${name}'s picture` : ''} /> : <UserRound size={Math.round(size * 0.58)} strokeWidth={1.8} aria-hidden="true" />}
    </span>
  );
}

// Avatar with a small camera button to add or change the picture (shrunk to 256 px, kept in this browser).
export function AvatarPicker({ name, photo, size = 72, onChange }) {
  const ref = useRef(null);
  const pick = async (e) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    try { onChange((await photoToJpeg(f, 256)).dataUrl); } catch { alert('That file could not be opened as a picture.'); }
  };
  return (
    <span className="avatar-picker">
      <Avatar name={name} photo={photo} size={size} />
      <button type="button" className="avatar-edit" onClick={() => ref.current.click()} aria-label={photo ? 'Change picture' : 'Add a picture'} title={photo ? 'Change picture' : 'Add a picture'}><Camera size={Math.max(13, Math.round(size * 0.2))} /></button>
      <input ref={ref} type="file" accept="image/*" hidden onChange={pick} />
    </span>
  );
}

export function Ring({ value, size = 120 }) {
  const r = size / 2 - 9;
  const c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} className="ring" aria-label={`${value}% complete`}>
      <circle cx={size / 2} cy={size / 2} r={r} className="ring-bg" />
      <circle cx={size / 2} cy={size / 2} r={r} className="ring-fg" strokeDasharray={c} strokeDashoffset={c * (1 - value / 100)} />
      <text x="50%" y="50%" dominantBaseline="central" textAnchor="middle">{value}%</text>
    </svg>
  );
}

export function AccessPicker({ value, onChange }) {
  return (
    <div className="segmented" role="radiogroup">
      {Object.entries(ACCESS).map(([k, v]) => (
        <button key={k} role="radio" aria-checked={value === k} title={v.hint}
          className={'seg seg-' + k + (value === k ? ' on' : '')} onClick={() => onChange(k)}>
          {v.label}
        </button>
      ))}
    </div>
  );
}

export function Switch({ checked, onChange, label }) {
  return (
    <label className="switch">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="track"><span className="thumb" /></span>
      <span>{label}</span>
    </label>
  );
}

export function Empty({ shape = 'blob', color = 'bonbon', title, children }) {
  return (
    <div className="empty">
      <ShapeTile name={shape} color={color} size={56} />
      <strong>{title}</strong>
      <p className="muted">{children}</p>
    </div>
  );
}
