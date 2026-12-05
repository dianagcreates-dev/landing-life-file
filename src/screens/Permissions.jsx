import { useState, useMemo, useEffect } from 'react';
import { Lock, Check } from 'lucide-react';
import { Shape } from '../Shapes.jsx';
import { useStore, canSee } from '../store.jsx';
import { SHAREABLE, LEVELS } from '../data.js';
import { AccessPicker, Switch, Field, Chip } from '../ui.jsx';

// What one trusted contact can see. Changes are a draft until confirmed.
export function AccessBuilder({ contact, onDirty }) {
  const { state, dispatch } = useStore();
  const initial = { level: contact.level, perms: contact.perms, canDownload: contact.canDownload, expires: contact.expires || '' };
  const [draft, setDraft] = useState(initial);
  const [saved, setSaved] = useState(false);
  const [situation, setSituation] = useState('everyday');
  const dirty = JSON.stringify(draft) !== JSON.stringify(initial);
  const first = contact.name.split(' ')[0];

  useEffect(() => { onDirty?.(dirty); }, [dirty]); // eslint-disable-line react-hooks/exhaustive-deps

  const change = (next) => { setSaved(false); setDraft(next); };
  const setPerm = (k, v) => change({ ...draft, perms: { ...draft.perms, [k]: v } });
  const applyLevel = (lvl) => change({ ...draft, level: lvl, perms: { ...LEVELS[lvl].perms } });
  const confirm = () => { dispatch({ type: 'setAccess', id: contact.id, values: draft }); setSaved(true); };

  const preview = useMemo(() => ({ ...contact, ...draft }), [contact, draft]);
  const emergency = situation === 'emergency';
  const visible = SHAREABLE.filter((s) => canSee(preview, s.id, emergency));
  const hidden = SHAREABLE.filter((s) => !canSee(preview, s.id, emergency));

  return (
    <div className="builder">
      <section className="card">
        <div className="card-head">
          <h3>{first}'s access</h3>
          <select value={draft.level} onChange={(e) => applyLevel(Number(e.target.value))} aria-label="Quick start">
            {Object.entries(LEVELS).map(([k, l]) => <option key={k} value={k}>Quick start: {l.name}</option>)}
          </select>
        </div>
        <p className="legend">
          <span><b className="lg lg-now" /> Now: they can see it today</span>
          <span><b className="lg lg-emergency" /> In an emergency: only once it's verified</span>
          <span><b className="lg lg-never" /> Never</span>
        </p>

        <ul className="perm-list">
          {SHAREABLE.map((s) => (
            <li key={s.id}>
              <div className="grow">
                <strong>{s.label}</strong>
                <small className="muted">{s.blurb}</small>
              </div>
              <AccessPicker value={draft.perms[s.id] || 'never'} onChange={(v) => setPerm(s.id, v)} />
            </li>
          ))}
        </ul>

        <details className="more">
          <summary>More options: downloads and end date</summary>
          <div className="perm-extra">
            <Switch checked={draft.canDownload} onChange={(v) => change({ ...draft, canDownload: v })} label="Can download documents (otherwise view only)" />
            <Field label="Access ends" hint="Leave empty to keep it until you change it.">
              <input type="date" value={draft.expires} onChange={(e) => change({ ...draft, expires: e.target.value })} />
            </Field>
          </div>
        </details>

        <div className="confirm-bar">
          {dirty ? <span className="warn-text small">Not saved yet. {first} still sees the old version.</span>
            : saved ? <span className="ok-text small"><Check size={14} /> Saved. {first}'s access is updated.</span>
              : <span className="muted small">This is what {first} can see right now.</span>}
          <span className="grow" />
          {dirty && <button className="btn btn-ghost" onClick={() => setDraft(initial)}>Undo</button>}
          <button className="btn btn-primary" disabled={!dirty} onClick={confirm}>Confirm for {first}</button>
        </div>
      </section>

      <aside className="card preview-card">
        <h3><Shape name="sparkle" color="tango" size={18} /> What {first} sees</h3>
        <div className="segmented small-seg">
          <button className={'seg' + (!emergency ? ' on' : '')} onClick={() => setSituation('everyday')}>Everyday</button>
          <button className={'seg' + (emergency ? ' on' : '')} onClick={() => setSituation('emergency')}>Verified emergency</button>
        </div>
        {emergency && <p className="hint-box"><Shape name="burst" color="tango" size={16} /> Only after the emergency is verified. A missed check-in alone never unlocks anything.</p>}

        <div className="mini-view">
          <p className="mini-title">{state.profile.preferredName}'s Sidekick</p>
          {visible.length === 0 ? <p className="muted small">Nothing yet. {first} only knows they're in your circle.</p> : (
            <ul>
              {visible.map((s) => (
                <li key={s.id}><Shape name="flower" color="inky" size={13} /> {s.label}
                  {preview.perms[s.id] === 'emergency' && <Chip tone="alert">Emergency</Chip>}
                </li>
              ))}
            </ul>
          )}
          {hidden.length > 0 && (
            <>
              <p className="mini-sub">Hidden from {first}</p>
              <ul className="locked">
                {hidden.map((s) => <li key={s.id}><Lock size={14} /> {s.label}</li>)}
              </ul>
            </>
          )}
          <p className="muted small">{draft.canDownload ? 'Can download documents.' : 'View only, no downloads.'}</p>
        </div>
      </aside>
    </div>
  );
}
