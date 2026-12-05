import { useState } from 'react';
import { UserPlus, Eye, SlidersHorizontal, UserX, MailCheck, MapPin, ShieldCheck } from 'lucide-react';
import { useStore, timeAgo, canSee } from '../store.jsx';
import { LEVELS, SHAREABLE } from '../data.js';
import { Modal, Field, Avatar, Chip, Empty } from '../ui.jsx';

export default function TrustedCircle({ go }) {
  const { state, dispatch } = useStore();
  const [inviting, setInviting] = useState(false);

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow">Trusted Circle</p>
          <h1>The people you trust</h1>
          <p className="lead">Being family doesn't give anyone access. Each person sees only what you choose.</p>
        </div>
        <div className="head-actions">
          <button className="btn btn-primary" onClick={() => setInviting(true)}><UserPlus size={16} /> Invite someone</button>
        </div>
      </header>

      {state.contacts.length === 0 ? (
        <Empty icon={UserPlus} title="No one in your circle yet">Start with one person who could help if something happened, ideally someone in your city.</Empty>
      ) : (
        <div className="contact-grid">
          {state.contacts.map((c) => {
            const shared = SHAREABLE.filter((s) => canSee(c, s.id, false)).length;
            const unlock = SHAREABLE.filter((s) => c.perms[s.id] === 'emergency').length;
            return (
              <article key={c.id} className="card contact">
                <div className="contact-top">
                  <Avatar name={c.name} size={48} />
                  <div className="grow">
                    <h3>{c.name}</h3>
                    <p className="muted">{c.relationship}</p>
                  </div>
                  {c.status === 'invited' ? <Chip tone="warn">Invitation sent</Chip> : <Chip tone="ok">Active</Chip>}
                </div>
                <div className="contact-meta">
                  <span><ShieldCheck size={14} /> {LEVELS[c.level].name}</span>
                  <span><MapPin size={14} /> {c.location}{c.local && ' · local'}</span>
                </div>
                <p className="access-line">
                  Sees <strong>{shared}</strong> section{shared === 1 ? '' : 's'} now{unlock > 0 && <>, <strong>{unlock}</strong> more in a verified emergency</>}.
                  {c.expires && <> Access ends {new Date(c.expires).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}.</>}
                </p>
                <p className="muted small">Last looked: {timeAgo(c.lastViewed)}</p>
                <div className="contact-actions">
                  <button className="btn btn-ghost sm" onClick={() => go('permissions:' + c.id)}><SlidersHorizontal size={14} /> Change access</button>
                  <button className="btn btn-ghost sm" onClick={() => go('view:' + c.id)}><Eye size={14} /> See their view</button>
                  {c.status === 'invited' && <button className="btn btn-ghost sm" onClick={() => dispatch({ type: 'accept', id: c.id })} title="Demo: pretend they accepted"><MailCheck size={14} /> Mark accepted (demo)</button>}
                  <button className="btn btn-danger-ghost sm" onClick={() => { if (confirm(`Remove ${c.name}? They will immediately lose access to everything.`)) dispatch({ type: 'revoke', id: c.id }); }}><UserX size={14} /> Remove</button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <section className="card">
        <div className="card-head">
          <h3>Access history</h3>
          <span className="muted small">Every invitation, change and view is recorded here, visible only to you.</span>
        </div>
        <ul className="timeline">
          {state.activity.map((a) => <li key={a.id}><span>{a.text}</span><small className="muted">{timeAgo(a.at)}</small></li>)}
        </ul>
      </section>

      {inviting && <InviteModal onClose={() => setInviting(false)} onDone={(id) => { setInviting(false); go('permissions:' + id); }} />}
    </div>
  );
}

function InviteModal({ onClose }) {
  const { state, dispatch } = useStore();
  const [step, setStep] = useState(1);
  const [c, setC] = useState({ name: '', relationship: '', email: '', phone: '', location: '', local: false, level: 1 });
  const set = (k) => (e) => setC({ ...c, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const valid = c.name.trim() && /\S+@\S+\.\S+/.test(c.email);
  const first = c.name.split(' ')[0] || 'them';

  const send = () => {
    dispatch({ type: 'invite', contact: { ...c, level: Number(c.level) } });
    onClose();
  };

  return (
    <Modal title={step === 1 ? 'Invite someone you trust' : `Check the invitation to ${first}`}
      subtitle={step === 1 ? 'You choose their access level now and can fine-tune it at any time.' : 'This is the email they will receive.'}
      onClose={onClose}
      footer={step === 1 ? <>
        <span className="grow" />
        <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" disabled={!valid} onClick={() => setStep(2)}>Preview invitation</button>
      </> : <>
        <button className="btn btn-ghost" onClick={() => setStep(1)}>Back</button>
        <span className="grow" />
        <button className="btn btn-primary" onClick={send}>Send invitation</button>
      </>}>
      {step === 1 ? (
        <>
          <div className="form-grid">
            <Field label="Name"><input value={c.name} onChange={set('name')} autoFocus /></Field>
            <Field label="Relationship"><input value={c.relationship} onChange={set('relationship')} placeholder="e.g. Sister, flatmate" /></Field>
            <Field label="Email"><input value={c.email} onChange={set('email')} inputMode="email" /></Field>
            <Field label="Phone"><input value={c.phone} onChange={set('phone')} inputMode="tel" /></Field>
            <Field label="Where they live"><input value={c.location} onChange={set('location')} placeholder="e.g. Berlin" /></Field>
            <label className="check"><input type="checkbox" checked={c.local} onChange={set('local')} /> They live near me and could be there in person</label>
          </div>
          <p className="field-label" style={{ marginTop: 18 }}>Access level</p>
          <div className="level-pick">
            {Object.entries(LEVELS).map(([k, l]) => (
              <label key={k} className={'level' + (String(c.level) === k ? ' on' : '')}>
                <input type="radio" name="level" value={k} checked={String(c.level) === k} onChange={set('level')} />
                <strong>{l.short} · {l.name}</strong>
                <span className="muted">{l.blurb}</span>
              </label>
            ))}
          </div>
        </>
      ) : (
        <div className="email-preview">
          <p className="muted small">To: {c.email}<br />Subject: {state.profile.preferredName} added you to their Life File</p>
          <hr />
          <p>Hi {first},</p>
          <p>{state.profile.preferredName} lives abroad and has added you to their trusted circle on LANDING as <strong>{LEVELS[c.level].name}</strong>. If something unexpected happens, you'll know where to begin.</p>
          <p>After you confirm your identity, you'll see only the information {state.profile.preferredName} chose to share with you. Some details unlock only in a verified emergency. {state.profile.preferredName} can see when you look, and can change or end your access at any time.</p>
          <p className="legal">This gives you information, not ownership of {state.profile.preferredName}'s records or legal authority to act for them.</p>
          <span className="btn btn-primary fake">Accept and verify my identity</span>
        </div>
      )}
    </Modal>
  );
}
