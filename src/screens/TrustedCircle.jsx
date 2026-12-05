import { useState } from 'react';
import { UserX, MailCheck, MapPin } from 'lucide-react';
import { Shape } from '../Shapes.jsx';
import { useStore } from '../store.jsx';
import { LEVELS } from '../data.js';
import { Modal, Field, AvatarPicker, Chip, Empty } from '../ui.jsx';

export function CircleStep() {
  const { state, dispatch } = useStore();
  const [inviting, setInviting] = useState(false);
  const hasLocal = state.contacts.some((c) => c.local);

  return (
    <>
      {!hasLocal && (
        <div className="tip"><Shape name="sparkle" color="tango" size={22} /><div className="grow"><strong>Add someone who lives near you</strong><small className="muted">Family far away can't be there in person. A local friend can.</small></div></div>
      )}

      {state.contacts.length === 0 ? (
        <Empty shape="cloud" title="No one in your circle yet">Start with one person who could help if something happened.</Empty>
      ) : (
        <div className="record-list">
          {state.contacts.map((c) => (
            <article key={c.id} className="card contact">
              <div className="contact-top">
                <AvatarPicker name={c.name} photo={c.photo} size={48} onChange={(photo) => dispatch({ type: 'contactPhoto', id: c.id, photo })} />
                <div className="grow">
                  <h3>{c.name}</h3>
                  <p className="muted">{c.relationship}</p>
                </div>
                {c.status === 'invited' ? <Chip tone="warn">Invitation sent</Chip> : <Chip tone="ok">Accepted</Chip>}
              </div>
              <div className="contact-meta">
                <span><Shape name="checker" color="inky" size={13} /> {LEVELS[c.level].name}</span>
                <span><MapPin size={14} /> {c.location}{c.local && ' · nearby'}</span>
              </div>
              <div className="contact-actions">
                {c.status === 'invited' && <button className="btn btn-ghost sm" onClick={() => dispatch({ type: 'accept', id: c.id })} title="Demo: pretend they accepted"><MailCheck size={14} /> Mark as accepted (demo)</button>}
                <span className="grow" />
                <button className="btn btn-danger-ghost sm" onClick={() => { if (confirm(`Remove ${c.name}? They will immediately lose access to everything.`)) dispatch({ type: 'revoke', id: c.id }); }}><UserX size={14} /> Remove</button>
              </div>
            </article>
          ))}
        </div>
      )}

      <div className="add-row">
        <button className="btn btn-soft" onClick={() => setInviting(true)}><Shape name="cloud" color="inky" size={18} /> Invite someone</button>
      </div>

      {inviting && <InviteModal onClose={() => setInviting(false)} />}
    </>
  );
}

function InviteModal({ onClose }) {
  const { state, dispatch } = useStore();
  const [step, setStep] = useState(1);
  const [c, setC] = useState({ name: '', relationship: '', email: '', phone: '', location: '', local: false, level: 1 });
  const set = (k) => (e) => setC({ ...c, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const valid = c.name.trim() && /\S+@\S+\.\S+/.test(c.email);
  const first = c.name.split(' ')[0] || 'them';
  const me = state.profile.preferredName;

  const send = () => {
    dispatch({ type: 'invite', contact: { ...c, level: Number(c.level) } });
    onClose();
  };

  return (
    <Modal title={step === 1 ? 'Invite someone you trust' : `Check the invitation to ${first}`}
      subtitle={step === 1 ? 'Being family doesn\'t give anyone access. You choose what they see in the next step.' : 'This is the email they will receive.'}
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
          <p className="field-label" style={{ marginTop: 18 }}>How much should they be able to help?</p>
          <div className="level-pick">
            {Object.entries(LEVELS).map(([k, l]) => (
              <label key={k} className={'level' + (String(c.level) === k ? ' on' : '')}>
                <input type="radio" name="level" value={k} checked={String(c.level) === k} onChange={set('level')} />
                <strong>{l.name}</strong>
                <span className="muted">{l.blurb}</span>
              </label>
            ))}
          </div>
        </>
      ) : (
        <div className="email-preview">
          <p className="muted small">To: {c.email}<br />Subject: {me} added you to their Sidekick</p>
          <hr />
          <p>Hi {first},</p>
          <p>{me} lives abroad and has added you to their trusted circle on Sidekick as <strong>{LEVELS[c.level].name}</strong>. If something unexpected happens, you'll know where to begin.</p>
          <p>After you confirm your identity, you'll see only the information {me} chose to share with you. Some details unlock only in a verified emergency. {me} can see when you look, and can change or end your access at any time.</p>
          <p className="legal">This gives you information, not ownership of {me}'s records or legal authority to act for them.</p>
          <span className="btn btn-primary fake">Accept and verify my identity</span>
        </div>
      )}
    </Modal>
  );
}
