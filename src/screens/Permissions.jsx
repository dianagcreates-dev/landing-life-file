import { useState, useMemo } from 'react';
import { Eye, Lock, Unlock, ShieldAlert, Check } from 'lucide-react';
import { useStore, canSee } from '../store.jsx';
import { SHAREABLE, LEVELS } from '../data.js';
import { AccessPicker, Avatar, Switch, Field, Chip, Empty } from '../ui.jsx';

export default function Permissions({ go, param }) {
  const { state } = useStore();
  const [id, setId] = useState(param || state.contacts[0]?.id);
  const contact = state.contacts.find((c) => c.id === id);

  if (!contact) {
    return (
      <div className="page">
        <Empty icon={Lock} title="No trusted contacts yet">Invite someone in Trusted Circle first, then choose what they can see here.</Empty>
      </div>
    );
  }

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow">Who sees what</p>
          <h1>Choose exactly what each person can see</h1>
          <p className="lead">Nothing changes until you confirm. The preview shows exactly what they'll see.</p>
        </div>
      </header>

      <div className="person-tabs">
        {state.contacts.map((c) => (
          <button key={c.id} className={'person-tab' + (c.id === id ? ' on' : '')} onClick={() => setId(c.id)}>
            <Avatar name={c.name} size={28} /> {c.name}
          </button>
        ))}
      </div>

      <Builder key={contact.id} contact={contact} go={go} />
    </div>
  );
}

function Builder({ contact, go }) {
  const { state, dispatch } = useStore();
  const initial = { level: contact.level, perms: contact.perms, canDownload: contact.canDownload, expires: contact.expires || '' };
  const [draft, setDraft] = useState(initial);
  const [saved, setSaved] = useState(false);
  const [situation, setSituation] = useState('everyday');
  const dirty = JSON.stringify(draft) !== JSON.stringify(initial);
  const first = contact.name.split(' ')[0];

  const setPerm = (k, v) => { setSaved(false); setDraft({ ...draft, perms: { ...draft.perms, [k]: v } }); };
  const applyLevel = (lvl) => { setSaved(false); setDraft({ ...draft, level: lvl, perms: { ...LEVELS[lvl].perms } }); };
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
          <select value={draft.level} onChange={(e) => applyLevel(Number(e.target.value))} aria-label="Start from a level">
            {Object.entries(LEVELS).map(([k, l]) => <option key={k} value={k}>Start from: {l.short} · {l.name}</option>)}
          </select>
        </div>
        <p className="muted small">{LEVELS[draft.level].blurb}</p>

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

        <div className="perm-extra">
          <Switch checked={draft.canDownload} onChange={(v) => { setSaved(false); setDraft({ ...draft, canDownload: v }); }} label="Can download documents (otherwise view only)" />
          <Field label="Access ends" hint="Leave empty to keep it until you change it.">
            <input type="date" value={draft.expires} onChange={(e) => { setSaved(false); setDraft({ ...draft, expires: e.target.value }); }} />
          </Field>
        </div>

        <div className="confirm-bar">
          {dirty ? <span className="muted small">You have changes {first} can't see yet.</span>
            : saved ? <span className="ok-text small"><Check size={14} /> Saved. {first}'s access is updated.</span>
              : <span className="muted small">This is {first}'s current access.</span>}
          <span className="grow" />
          {dirty && <button className="btn btn-ghost" onClick={() => setDraft(initial)}>Undo changes</button>}
          <button className="btn btn-primary" disabled={!dirty} onClick={confirm}>Confirm access for {first}</button>
        </div>
      </section>

      <aside className="card preview-card">
        <div className="card-head">
          <h3><Eye size={17} /> What {first} sees</h3>
        </div>
        <div className="segmented small-seg">
          <button className={'seg' + (!emergency ? ' on' : '')} onClick={() => setSituation('everyday')}>Everyday</button>
          <button className={'seg' + (emergency ? ' on' : '')} onClick={() => setSituation('emergency')}>Verified emergency</button>
        </div>
        {emergency && <p className="hint-box"><ShieldAlert size={15} /> Only after the emergency is verified. A missed check-in alone never unlocks anything.</p>}

        <div className="mini-view">
          <p className="mini-title">{state.profile.preferredName}'s Life File</p>
          {visible.length === 0 ? <p className="muted small">Nothing yet. {first} only knows they're in your circle.</p> : (
            <ul>
              {visible.map((s) => (
                <li key={s.id}><Unlock size={14} /> {s.label}
                  {preview.perms[s.id] === 'emergency' && <Chip tone="alert">Emergency</Chip>}
                </li>
              ))}
            </ul>
          )}
          {hidden.length > 0 && (
            <>
              <p className="mini-sub">Not visible to {first}</p>
              <ul className="locked">
                {hidden.map((s) => <li key={s.id}><Lock size={14} /> {s.label}</li>)}
              </ul>
            </>
          )}
          <p className="muted small">{draft.canDownload ? 'Can download documents.' : 'View only, no downloads.'}</p>
        </div>
        <button className="btn btn-soft full" onClick={() => go('view:' + contact.id)} disabled={dirty} title={dirty ? 'Confirm your changes first' : ''}>
          <Eye size={15} /> Open {first}'s full view
        </button>
      </aside>
    </div>
  );
}
