import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Pencil, Circle } from 'lucide-react';
import { Shape, ShapeTile } from './Shapes.jsx';
import { useStore, essentials, completion, recordStatus, planSteps, timeAgo } from './store.jsx';
import { CATEGORIES, SHAREABLE } from './data.js';
import { Ring, Avatar } from './ui.jsx';
import { ProfileForm, CategoryRecords } from './screens/LifeFile.jsx';
import { CircleStep } from './screens/TrustedCircle.jsx';
import { AccessBuilder } from './screens/Permissions.jsx';
import { PlanStep } from './screens/EmergencyPlan.jsx';
import ContactView from './screens/ContactView.jsx';
import { ThemeToggle } from './theme.jsx';
import '@fontsource/fredoka/600.css';

const BRAND = import.meta.env.BASE_URL + 'brand/';

const STAGES = [
  { label: 'About you', shape: 'flower', color: 'zesty', blurb: 'The basics: where you live, study and work.' },
  { label: 'Your essentials', shape: 'arch', color: 'tango', blurb: 'Bank, insurance, home, studies and work, one section at a time.' },
  { label: 'Your people', shape: 'cloud', color: 'bonbon', blurb: 'Invite the people you trust, near and far.' },
  { label: 'Who sees what', shape: 'checker', color: 'currentColor', blurb: 'Choose, person by person, what they can see and when.' },
  { label: 'Emergency plan', shape: 'burst', color: 'tango', blurb: 'Who to call first and where everything is.' },
  { label: 'Check it', shape: 'sparkle', color: 'zesty', blurb: 'See exactly what each person sees.' },
];

const SECTION_COPY = {
  money: ['Money and bills', 'Your bank and regular payments, so nothing important is missed if you can\'t deal with it yourself. Never passwords or PINs.'],
  health: ['Health and insurance', 'If you end up in hospital, your insurer\'s assistance number is the first thing someone needs.'],
  home: ['Your home', 'Your landlord and rental agreement, in case someone needs to reach them for you.'],
  study: ['Your studies', 'Your university and residence permit. In Germany, your permit depends on staying enrolled.'],
  work: ['Your work', 'Who to tell at work if you suddenly can\'t come in.'],
};

function buildSteps(state) {
  const sections = CATEGORIES.filter((c) => c.id !== 'profile');
  const contacts = state.contacts;
  return [
    { id: 'welcome' },
    { id: 'profile', stage: 0, title: 'First, a little about you', why: 'This helps the people you trust know who they\'re helping. Nobody sees it until you share it.' },
    ...sections.map((c, i) => ({ id: 'cat:' + c.id, stage: 1, sub: `Section ${i + 1} of ${sections.length}`, title: SECTION_COPY[c.id][0], why: SECTION_COPY[c.id][1] })),
    { id: 'circle', stage: 2, title: 'Who do you trust?', why: 'Pick one or two people who could help if something happened. Ideally one of them lives near you.' },
    ...(contacts.length
      ? contacts.map((c, i) => ({ id: 'perm:' + c.id, stage: 3, sub: `Person ${i + 1} of ${contacts.length}`, title: `What can ${c.name.split(' ')[0]} see?`, why: 'Being family doesn\'t unlock anything. Start with less: you can add more, or take it back, at any time.' }))
      : [{ id: 'perm:none', stage: 3, title: 'Who sees what', why: 'Invite someone first, then come back here.' }]),
    { id: 'plan', stage: 4, title: 'Your emergency plan', why: 'If something happens, this is where the people you trust begin.' },
    { id: 'preview', stage: 5, title: 'See it through their eyes', why: 'This is exactly what each person sees today, and what unlocks only in a verified emergency.' },
    { id: 'done' },
  ];
}

export default function Journey({ openModal }) {
  const { state, dispatch } = useStore();
  const steps = useMemo(() => buildSteps(state), [state]);
  const index = Math.max(0, steps.findIndex((s) => s.id === state.step));
  const step = steps[index];
  const [blocked, setBlocked] = useState(false);

  const goStep = (id) => { setBlocked(false); dispatch({ type: 'step', step: id }); };
  useEffect(() => { window.scrollTo({ top: 0 }); }, [step.id]);

  // A removed contact can leave us on a step that no longer exists.
  useEffect(() => { if (steps.findIndex((s) => s.id === state.step) === -1) goStep(steps[0].id); }, [steps, state.step]); // eslint-disable-line react-hooks/exhaustive-deps

  const next = steps[index + 1];
  const prev = steps[index - 1];
  const nextLabel = !next ? '' : next.id === 'done' ? 'Finish' : next.stage !== step.stage ? `Next: ${STAGES[next.stage].label}` : 'Next';

  if (step.id === 'welcome') return <Welcome onStart={() => goStep(steps[1].id)} goStep={goStep} />;
  if (step.id === 'done') return <Done goStep={goStep} openModal={openModal} />;

  return (
    <div className="journey">
      <TopBar stage={step.stage} steps={steps} goStep={goStep} openModal={openModal} />

      <main className={'step' + (step.id.startsWith('perm:') || step.id === 'preview' ? ' wide' : '')}>
        <header className="step-head">
          <p className="eyebrow">Step {step.stage + 1} of {STAGES.length}{step.sub && <> · {step.sub}</>}</p>
          <h1>{step.title}</h1>
          <p className="lead">{step.why}</p>
        </header>

        <div className="step-body">
          {step.id === 'profile' && <ProfileForm />}
          {step.id.startsWith('cat:') && <CategoryRecords key={step.id} cat={step.id.slice(4)} openReader={() => openModal('reader')} />}
          {step.id === 'circle' && <CircleStep />}
          {step.id.startsWith('perm:') && step.id !== 'perm:none' && (
            <AccessBuilder key={step.id} contact={state.contacts.find((c) => 'perm:' + c.id === step.id)} onDirty={setBlocked} />
          )}
          {step.id === 'perm:none' && <button className="btn btn-soft" onClick={() => goStep('circle')}><Shape name="cloud" color="bonbon" size={18} /> Invite someone</button>}
          {step.id === 'plan' && <PlanStep goStep={goStep} />}
          {step.id === 'preview' && <PreviewStep />}
        </div>
      </main>

      <footer className="step-foot">
        <div className="step-foot-inner">
          <button className="btn btn-ghost" onClick={() => goStep(prev.id)}><ArrowLeft size={16} /> Back</button>
          <span className="grow foot-note">
            {blocked ? <span className="warn-text">Confirm or undo your changes first.</span> : <><Check size={14} /> Saved as you go</>}
          </span>
          <button className="btn btn-primary" disabled={blocked} onClick={() => goStep(next.id)}>{nextLabel} <ArrowRight size={16} /></button>
        </div>
      </footer>
    </div>
  );
}

function TopBar({ stage, steps, goStep, openModal }) {
  const { dispatch } = useStore();
  const firstOf = (s) => steps.find((x) => x.stage === s).id;
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <button className="brand plain" onClick={() => goStep('welcome')} title="Back to the start">
          <img className="logo-img" src={BRAND + 'sidekick-logo-dark.svg'} alt="Sidekick" />
        </button>
        <ol className="stepper" aria-label="Progress">
          {STAGES.map((s, i) => (
            <li key={s.label} className={i < stage ? 'done' : i === stage ? 'now' : ''}>
              <button onClick={() => goStep(firstOf(i))} aria-current={i === stage ? 'step' : undefined}>
                <span className="bullet">{i < stage ? <Check size={13} /> : i + 1}</span>
                <span className="stage-label">{s.label}</span>
              </button>
            </li>
          ))}
        </ol>
        <Menu goStep={goStep} />
      </div>
      <div className="progress"><span style={{ width: `${Math.min(100, ((stage + 1) / STAGES.length) * 100)}%` }} /></div>
    </header>
  );
}

// Sign up starts the journey; Log in opens the summary, as a returning user would see it.
// The prototype has no real accounts.
function Menu({ goStep }) {
  return (
    <div className="menu">
      <ThemeToggle />
      <button className="btn-auth outline" onClick={() => goStep('done')}>Log in</button>
      <button className="btn-auth" onClick={() => goStep('profile')}>Sign up</button>
    </div>
  );
}

function PreviewStep() {
  const { state } = useStore();
  const [id, setId] = useState(state.contacts[0]?.id);
  if (!state.contacts.length) return <p className="muted">No one to preview yet. Invite someone in step 3.</p>;
  return (
    <>
      <div className="person-tabs">
        {state.contacts.map((c) => (
          <button key={c.id} className={'person-tab' + (c.id === id ? ' on' : '')} onClick={() => setId(c.id)}>
            <Avatar name={c.name} size={28} /> {c.name}
          </button>
        ))}
      </div>
      <ContactView key={id} contactId={id} embedded />
    </>
  );
}

function Welcome({ onStart, goStep }) {
  // The row is drawn twice so the slide can loop without a gap.
  const loop = [...STAGES.map((s, i) => ({ ...s, n: i + 1 })), ...STAGES.map((s, i) => ({ ...s, n: i + 1, copy: true }))];
  return (
    <div className="journey">
      <header className="topbar">
        <div className="topbar-inner">
          <span className="brand"><img className="logo-img" src={BRAND + 'sidekick-logo-dark.svg'} alt="Sidekick" /></span>
          <span className="grow" />
          <Menu goStep={goStep} />
        </div>
      </header>

      <main className="welcome">
        <section className="welcome-hero">
          <h1>Far from home. Never out of the loop.</h1>
          <p className="welcome-lead">Your life abroad comes with a lot of moving parts. Sidekick brings your documents, contacts and essential details together, so the people you trust can find their way around when they need to. Your information, your rules.</p>
        </section>
      </main>

      <section className="marquee" aria-label="How it works">
        <ol className="marquee-track">
          {loop.map((s) => (
            <li key={s.label + (s.copy ? '-copy' : '')} className="stage-card" aria-hidden={s.copy ? true : undefined}>
              <Shape name={s.shape} color={s.color} size={64} className="stage-shape" />
              <div><strong>{s.label}</strong><small>{s.blurb}</small></div>
            </li>
          ))}
        </ol>
      </section>

      <div className="welcome-start">
        <button className="cta-btn" onClick={onStart}>
          Let's roll
          <svg width="34" height="34" viewBox="0 0 74 74" fill="none" aria-hidden="true">
            <circle cx="37" cy="37" r="35.5" stroke="currentColor" strokeWidth="3" />
            <path d="M25 35.5C24.1716 35.5 23.5 36.1716 23.5 37C23.5 37.8284 24.1716 38.5 25 38.5V35.5ZM49.0607 38.0607C49.6464 37.4749 49.6464 36.5251 49.0607 35.9393L39.5147 26.3934C38.9289 25.8076 37.9792 25.8076 37.3934 26.3934C36.8076 26.9792 36.8076 27.9289 37.3934 28.5147L45.8787 37L37.3934 45.4853C36.8076 46.0711 36.8076 47.0208 37.3934 47.6066C37.9792 48.1924 38.9289 48.1924 39.5147 47.6066L49.0607 38.0607ZM25 38.5L48 38.5V35.5L25 35.5V38.5Z" fill="currentColor" />
          </svg>
        </button>
        <p className="welcome-foot">
          <strong>A few minutes now. Peace of mind later.</strong>
          <span>About 10 minutes · Saves automatically · Pick up anytime</span>
        </p>
      </div>
    </div>
  );
}

function Done({ goStep, openModal }) {
  const { state } = useStore();
  const pct = completion(state);
  const todo = essentials(state).filter((e) => !e.done);
  const needs = state.records.filter((r) => recordStatus(r).key !== 'ok').length;
  const accepted = state.contacts.filter((c) => c.status === 'active').length;
  const gaps = planSteps(state).filter((s) => !s.ok).length;
  const sharedNow = (c) => SHAREABLE.filter((s) => c.perms[s.id] === 'now').length;

  const rows = [
    { stage: 0, step: 'profile', text: `${state.profile.legalName} · ${state.profile.address}` },
    { stage: 1, step: 'cat:money', text: `${state.records.length} records${needs ? ` · ${needs} need a look` : ' · all up to date'}` },
    { stage: 2, step: 'circle', text: `${state.contacts.length} people · ${accepted} accepted` },
    { stage: 3, step: state.contacts[0] ? 'perm:' + state.contacts[0].id : 'perm:none', text: state.contacts.map((c) => `${c.name.split(' ')[0]}: ${sharedNow(c)} sections now`).join(' · ') || 'No one yet' },
    { stage: 4, step: 'plan', text: gaps ? `${gaps} step${gaps > 1 ? 's' : ''} missing a detail` : 'Complete' },
    { stage: 5, step: 'preview', text: 'See what each person sees' },
  ];

  return (
    <div className="journey">
      <TopBar stage={6} steps={buildSteps(state)} goStep={goStep} openModal={openModal} />
      <main className="step">
        <section className="done-hero">
          <Ring value={pct} size={132} />
          <div>
            <p className="eyebrow">All steps done</p>
            <h1>{pct === 100 ? `Your Sidekick is ready, ${state.profile.preferredName}.` : `Nearly there, ${state.profile.preferredName}.`}</h1>
            <p className="lead">{todo.length ? `${todo.length} thing${todo.length > 1 ? 's' : ''} left to make it complete.` : 'Everything essential is in place. We\'ll remind you when something needs a review.'}</p>
          </div>
        </section>

        {todo.length > 0 && (
          <section className="card">
            <h3>Still to do</h3>
            <ul className="checklist">
              {todo.map((e) => (
                <li key={e.id}>
                  <Circle size={17} />
                  <div><span>{e.label}</span>{e.hint && <small className="muted">{e.hint}</small>}</div>
                  <button className="btn btn-primary sm" onClick={() => (e.go === 'reader' ? openModal('reader') : goStep(e.step))}>Fix</button>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="card">
          <h3>Your Sidekick</h3>
          <ul className="summary-list">
            {rows.map((r) => {
              const S = STAGES[r.stage];
              return (
                <li key={r.stage}>
                  <Shape name={S.shape} color={S.color} size={34} className="stage-shape" />
                  <div className="grow"><strong>{S.label}</strong><small className="muted">{r.text}</small></div>
                  <button className="btn btn-ghost sm" onClick={() => goStep(r.step)}><Pencil size={14} /> {r.stage === 5 ? 'Open' : 'Edit'}</button>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="card ai-card">
          <ShapeTile name="burst" color="bonbon" size={48} />
          <div>
            <h3>Got a new letter?</h3>
            <p className="muted">Paste it in. Sidekick explains it in plain English, finds the dates and adds it for you to check.</p>
            <button className="btn btn-primary" onClick={() => openModal('reader')}>Read a document</button>
          </div>
        </section>

        <section className="card">
          <div className="card-head">
            <h3>Access history</h3>
            <span className="muted small">Only you see this</span>
          </div>
          <ul className="timeline">
            {state.activity.slice(0, 8).map((a) => <li key={a.id}><span>{a.text}</span><small className="muted">{timeAgo(a.at)}</small></li>)}
          </ul>
        </section>

        <p className="boundary">Sidekick gives the people you trust organised information. It doesn't transfer money, grant bank access, replace a will or give anyone legal authority to act for you.</p>
        <p className="boundary"><button className="inline-link" onClick={() => openModal('settings')}>Demo settings</button>: Claude API key and reset demo</p>
      </main>
    </div>
  );
}
