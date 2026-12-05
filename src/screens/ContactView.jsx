import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Lock, Phone, MapPin, Hash, User, Download } from 'lucide-react';
import { Shape, ShapeTile } from '../Shapes.jsx';
import { useStore, canSee, planSteps } from '../store.jsx';
import { SHAREABLE, CATEGORIES, KINDS, LEVELS } from '../data.js';
import { Avatar, Chip } from '../ui.jsx';

export default function ContactView({ contactId, onExit, onSwitch, embedded }) {
  const { state, dispatch } = useStore();
  const contact = state.contacts.find((c) => c.id === contactId);
  const [emergency, setEmergency] = useState(false);
  const me = state.profile.preferredName;

  const logged = useRef(null);
  useEffect(() => {
    if (contact?.status !== 'active') return;
    if (!emergency && logged.current === contactId) return;
    logged.current = contactId;
    dispatch({ type: 'viewed', id: contactId, emergency });
    // log one view per open, and one when an emergency is verified
  }, [contactId, emergency, contact?.status]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!contact) return null;
  const first = contact.name.split(' ')[0];
  const see = (id) => canSee(contact, id, emergency);
  const hasEmergencyOnly = SHAREABLE.some((s) => contact.perms[s.id] === 'emergency');
  const locked = SHAREABLE.filter((s) => !see(s.id));

  return (
    <div className={embedded ? 'frame' : 'contact-shell'}>
      {embedded ? (
        <div className="frame-bar"><span /><span /><span /><p>{contact.name}'s screen</p></div>
      ) : (
        <div className="demo-bar">
          <button className="btn btn-ghost sm on-dark" onClick={onExit}><ArrowLeft size={15} /> Back to {me}'s view</button>
          <span>Demo: you are seeing what <strong>{contact.name}</strong> sees</span>
          <select value={contactId} onChange={(e) => onSwitch(e.target.value)} aria-label="Switch contact">
            {state.contacts.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
      )}

      <div className="contact-page">
        <header className="cv-head">
          <img src={import.meta.env.BASE_URL + 'brand/sidekick-icon.svg'} alt="" width="52" height="52" />
          <div>
            <p className="eyebrow">Sidekick</p>
            <h1>{state.profile.legalName}</h1>
            <p className="muted">Shared with you, {contact.name}, as {contact.relationship.toLowerCase()} · {LEVELS[contact.level].name}</p>
          </div>
        </header>

        {contact.status === 'invited' ? (
          <section className="card invite-card">
            <ShapeTile name="arch" color="bonbon" size={52} />
            <h2>{me} added you to their trusted circle</h2>
            <p>After you confirm your identity, you'll see only what {me} chose to share with you. {me} can see when you look and can end your access at any time.</p>
            <p className="legal">This gives you information, not ownership of {me}'s records or legal authority to act for them.</p>
            <button className="btn btn-primary" onClick={() => dispatch({ type: 'accept', id: contact.id })}>Accept and verify my identity (demo)</button>
          </section>
        ) : (
          <>
            <div className="notice">
              <Shape name="daisy" color="inky" size={18} />
              <p>{me} chose what you can see. This is information to help you know where to begin. It isn't legal authority to act for {me}. {me} can see when you open this page.</p>
            </div>

            {hasEmergencyOnly && (
              <div className={'situation' + (emergency ? ' on' : '')}>
                <Shape name={emergency ? 'burst' : 'flower'} color={emergency ? 'tango' : 'inky'} size={24} />
                <div className="grow">
                  <strong>{emergency ? 'Verified emergency (demo)' : 'Everyday access'}</strong>
                  <small>{emergency
                    ? `Extra information ${me} prepared for an emergency is now visible. In the real product this follows a verification process.`
                    : `Some information unlocks only after an emergency is verified. Missing a check-in alone never unlocks it.`}</small>
                </div>
                <button className={'btn sm ' + (emergency ? 'btn-ghost' : 'btn-alert')} onClick={() => setEmergency(!emergency)}>
                  {emergency ? 'End simulation' : 'Simulate verified emergency'}
                </button>
              </div>
            )}

            {see('plan') && <PlanBlock contact={contact} see={see} />}
            {see('wishes') && state.plan.instructions && (
              <section className="card">
                <h3>In {me}'s words</h3>
                <p className="quote">{state.plan.instructions}</p>
              </section>
            )}
            {see('profile') && <ProfileBlock />}
            {CATEGORIES.filter((c) => c.id !== 'profile' && see(c.id)).map((c) => (
              <RecordsBlock key={c.id} cat={c} canDownload={contact.canDownload} />
            ))}

            {locked.length > 0 && (
              <section className="card locked-card">
                <h3><Lock size={16} /> Not shared with you</h3>
                <div className="locked-tags">{locked.map((s) => <span key={s.id}>{s.label}</span>)}</div>
                <p className="muted small">If you think you need this, ask {me} directly.</p>
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function PlanBlock({ contact, see }) {
  const { state } = useStore();
  const steps = planSteps(state).filter((s) => s.section === 'plan' || see(s.section));
  return (
    <section className="card plan-card">
      <h3>Where to begin</h3>
      <ol className="steps">
        {steps.map((s, i) => (
          <li key={s.id} className={s.ok ? '' : 'gap'}>
            <span className="step-n">{i + 1}</span>
            <div className="grow">
              <strong>{s.id === 'call-' + contact.id ? `${s.title.replace(contact.name, 'you')} (that's you)` : s.title}</strong>
              <small>{s.detail}</small>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function ProfileBlock() {
  const { state } = useStore();
  const p = state.profile;
  return (
    <section className="card">
      <h3>About {p.preferredName}</h3>
      <dl className="kv">
        <dt>Address</dt><dd>{p.address}</dd>
        <dt>Phone</dt><dd>{p.phone}</dd>
        <dt>Studies</dt><dd>{p.university}</dd>
        <dt>Works at</dt><dd>{p.employer}</dd>
        <dt>Languages</dt><dd>{p.languages}</dd>
      </dl>
    </section>
  );
}

function RecordsBlock({ cat, canDownload }) {
  const { state } = useStore();
  const records = state.records.filter((r) => r.category === cat.id);
  return (
    <section className="card">
      <h3>{cat.label}</h3>
      {records.length === 0 ? <p className="muted small">Nothing added yet.</p> : (
        <ul className="cv-records">
          {records.map((r) => (
            <li key={r.id}>
              <div className="grow">
                <span className="kind">{KINDS[r.kind]}</span>
                <strong>{r.title}</strong>
                <span className="muted">{r.provider}</span>
                <dl className="facts">
                  {r.reference && <div><Hash size={13} /><dd>{r.reference}</dd></div>}
                  {r.phone && <div><Phone size={13} /><dd><a href={'tel:' + r.phone.replace(/\s/g, '')}>{r.phone}</a></dd></div>}
                  {r.contactPerson && <div><User size={13} /><dd>{r.contactPerson}</dd></div>}
                  {r.docLocation && <div><MapPin size={13} /><dd>{r.docLocation}</dd></div>}
                </dl>
              </div>
              {canDownload
                ? <button className="btn btn-ghost sm" onClick={() => alert('Demo: no real files are stored in this prototype.')}><Download size={14} /> Copy</button>
                : <Chip>View only</Chip>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
