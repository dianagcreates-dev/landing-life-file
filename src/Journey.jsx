import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Pencil, Circle, LogOut, UserRound, LayoutList, Settings } from 'lucide-react';
import { Shape, ShapeTile } from './Shapes.jsx';
import { useStore, essentials, completion, recordStatus, planSteps, timeAgo } from './store.jsx';
import { CATEGORIES, SHAREABLE } from './data.js';
import { Ring, Avatar } from './ui.jsx';
import { ProfileForm, CategoryRecords } from './screens/LifeFile.jsx';
import { CircleStep } from './screens/TrustedCircle.jsx';
import { AccessBuilder } from './screens/Permissions.jsx';
import { PlanStep } from './screens/EmergencyPlan.jsx';
import { MailboxStep, TodoList } from './screens/Mailbox.jsx';
import ContactView from './screens/ContactView.jsx';
import { ThemeToggle } from './theme.jsx';
import '@fontsource/fredoka/600.css';

const BRAND = import.meta.env.BASE_URL + 'brand/';

export const STAGES = [
  { label: 'Your essentials', shape: 'arch', color: 'tango', blurb: 'Bank, insurance, home, studies and work, one section at a time.' },
  { label: 'Mailbox', shape: 'flower', color: 'zesty', blurb: 'Snap a German letter. Get it in English, plus a to-do list.', isNew: true },
  { label: 'Your people', shape: 'cloud', color: 'bonbon', blurb: 'Invite the people you trust, near and far.' },
  { label: 'Who sees what', shape: 'checker', color: 'currentColor', blurb: 'Choose, person by person, what they can see and when.' },
  { label: 'Emergency plan', shape: 'burst', color: 'tango', blurb: 'Who to call first and where everything is.' },
  { label: 'Your Circle', shape: 'sparkle', color: 'zesty', blurb: 'See exactly what each person you trust can see.' },
];

const SECTION_COPY = {
  money: ['Money and bills', 'Your bank and regular payments, so nothing important is missed if you can\'t deal with it yourself. Never passwords or PINs.'],
  health: ['Health and insurance', 'If you end up in hospital, your insurer\'s assistance number is the first thing someone needs.'],
  home: ['Your home', 'Your landlord and rental agreement, in case someone needs to reach them for you.'],
  study: ['Your studies', 'Your university and residence permit. In Germany, your permit depends on staying enrolled.'],
  work: ['Your work', 'Who to tell at work if you suddenly can\'t come in.'],
};

// The linear journey. Sign-up and "About you" sit outside it.
function buildSteps(state) {
  const sections = CATEGORIES.filter((c) => c.id !== 'profile');
  const contacts = state.contacts;
  return [
    ...sections.map((c, i) => ({ id: 'cat:' + c.id, stage: 0, nav: SECTION_COPY[c.id][0], sub: `Section ${i + 1} of ${sections.length}`, title: SECTION_COPY[c.id][0], why: SECTION_COPY[c.id][1] })),
    { id: 'mailbox', stage: 1, title: 'Your mailbox', why: 'German post piling up in a corner? Take a photo of each letter. Sidekick translates it, tells you what it means and adds anything you need to do to your to-do list.' },
    { id: 'circle', stage: 2, title: 'Who do you trust?', why: 'Pick one or two people who could help if something happened. Ideally one of them lives near you.' },
    ...(contacts.length
      ? contacts.map((c, i) => ({ id: 'perm:' + c.id, stage: 3, nav: c.name.split(' ')[0], sub: `Person ${i + 1} of ${contacts.length}`, title: `What can ${c.name.split(' ')[0]} see?`, why: 'Being family doesn\'t unlock anything. Start with less: you can add more, or take it back, at any time.' }))
      : [{ id: 'perm:none', stage: 3, title: 'Who sees what', why: 'Invite someone first, then come back here.' }]),
    { id: 'plan', stage: 4, title: 'Your emergency plan', why: 'If something happens, this is where the people you trust begin.' },
    { id: 'preview', stage: 5, title: 'Your Circle', why: 'Exactly what each person you trust sees today, and what unlocks only in a verified emergency.' },
    { id: 'done' },
  ];
}

export default function Journey({ openModal }) {
  const { state, dispatch } = useStore();
  const steps = useMemo(() => buildSteps(state), [state]);
  const [blocked, setBlocked] = useState(false);
  const goStep = (id) => { setBlocked(false); dispatch({ type: 'step', step: id }); };
  const known = state.step === 'welcome' || state.step === 'signup' || state.step === 'profile' || steps.some((s) => s.id === state.step);

  useEffect(() => { window.scrollTo({ top: 0 }); }, [state.step]);
  // A removed contact can leave us on a step that no longer exists.
  useEffect(() => { if (!known) goStep(state.step.startsWith('perm:') ? 'circle' : 'welcome'); }, [known, state.step]); // eslint-disable-line react-hooks/exhaustive-deps

  if (state.step === 'welcome' || !known) return <Welcome goStep={goStep} />;
  if (state.step === 'signup') return <SignUp goStep={goStep} />;

  const index = steps.findIndex((s) => s.id === state.step);
  const step = index === -1 ? { id: 'profile', title: 'About you', why: '' } : steps[index];
  const next = steps[index + 1];
  const prev = steps[index - 1];
  const nextLabel = !next ? '' : next.id === 'done' ? 'Finish' : next.stage !== step.stage ? `Next: ${STAGES[next.stage].label}` : 'Next';

  return (
    <div className="journey">
      <Header goStep={goStep} variant="app" />
      <div className="app-shell">
        <Sidebar steps={steps} current={step} goStep={goStep} openModal={openModal} />
        <div className="app-main">
          {step.id === 'done' ? <Done goStep={goStep} openModal={openModal} /> : (
            <>
              <main className={'step' + (step.id.startsWith('perm:') || step.id === 'preview' || step.id === 'mailbox' ? ' wide' : '')}>
                <header className="step-head">
                  {step.stage !== undefined && <p className="eyebrow">Step {step.stage + 1} of {STAGES.length}{step.sub && <> · {step.sub}</>}</p>}
                  <h1>{step.title}</h1>
                  {step.why && <p className="lead">{step.why}</p>}
                </header>
                <div className="step-body">
                  {step.id === 'profile' && <ProfileForm />}
                  {step.id.startsWith('cat:') && <CategoryRecords key={step.id} cat={step.id.slice(4)} openReader={() => openModal('reader')} />}
                  {step.id === 'mailbox' && <MailboxStep openModal={openModal} />}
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
                  {step.id === 'profile'
                    ? <button className="btn btn-ghost" onClick={() => goStep('done')}><ArrowLeft size={16} /> Summary</button>
                    : <button className="btn btn-ghost" onClick={() => goStep(prev ? prev.id : 'welcome')}><ArrowLeft size={16} /> Back</button>}
                  <span className="grow foot-note">
                    {blocked ? <span className="warn-text">Confirm or undo your changes first.</span> : <><Check size={14} /> Saved as you go</>}
                  </span>
                  {step.id === 'profile'
                    ? <button className="btn btn-primary" onClick={() => goStep('done')}>Done <Check size={16} /></button>
                    : <button className="btn btn-primary" disabled={blocked} onClick={() => goStep(next.id)}>{nextLabel} <ArrowRight size={16} /></button>}
                </div>
              </footer>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// One header for every page, always the same height. What sits on the right depends on where you are.
// The prototype has no real accounts: Log in opens the summary, Log out returns to the start.
function Header({ goStep, variant }) {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <button className="brand plain" onClick={() => goStep('welcome')} title="Sidekick home">
          <img className="logo-img" src={BRAND + 'sidekick-logo-dark.svg'} alt="Sidekick" />
        </button>
        <span className="grow" />
        <div className="menu">
          <ThemeToggle />
          {variant === 'welcome' && <>
            <button className="btn-auth outline" onClick={() => goStep('done')}>Log in</button>
            <button className="btn-auth" onClick={() => goStep('signup')}>Sign up</button>
          </>}
          {variant === 'app' && <button className="btn-auth outline" onClick={() => goStep('welcome')}><LogOut size={15} /> Log out</button>}
        </div>
      </div>
    </header>
  );
}

function Sidebar({ steps, current, goStep, openModal }) {
  const { state } = useStore();
  const openTodos = state.todos.filter((t) => !t.done).length;
  const stage = current.id === 'done' ? STAGES.length : current.stage;
  return (
    <nav className="sidebar" aria-label="Your Sidekick">
      <ol className="side-stages">
        {STAGES.map((s, i) => {
          const own = steps.filter((x) => x.stage === i);
          const isNow = i === stage;
          return (
            <li key={s.label} className={(isNow ? 'now' : '') + (stage !== undefined && i < stage ? ' done' : '')}>
              <button className="side-item" onClick={() => goStep(own[0].id)} aria-current={isNow ? 'step' : undefined}>
                <Shape name={s.shape} color={s.color} size={22} className="side-shape" />
                <span className="grow">{s.label}</span>
                {i === 1 && openTodos > 0 && <span className="side-count" title={`${openTodos} open to-dos`}>{openTodos}</span>}
                {stage !== undefined && i < stage && <Check size={15} className="side-check" />}
              </button>
              {isNow && own.length > 1 && (
                <ul className="side-sub">
                  {own.map((x) => (
                    <li key={x.id}>
                      <button className={x.id === current.id ? 'on' : ''} onClick={() => goStep(x.id)} aria-current={x.id === current.id ? 'page' : undefined}>{x.nav}</button>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ol>
      <div className="side-extra">
        <button className={'side-item' + (current.id === 'done' ? ' on' : '')} onClick={() => goStep('done')}><LayoutList size={18} /> <span className="grow">Summary</span></button>
        <button className={'side-item' + (current.id === 'profile' ? ' on' : '')} onClick={() => goStep('profile')}><UserRound size={18} /> <span className="grow">About you</span></button>
        <button className="side-item" onClick={() => openModal('settings')}><Settings size={18} /> <span className="grow">Settings</span></button>
      </div>
      <div className="side-progress">
        <span>{completion(state)}% ready</span>
        <div className="progress"><span style={{ width: completion(state) + '%' }} /></div>
      </div>
    </nav>
  );
}

function SignUp({ goStep }) {
  return (
    <div className="journey">
      <Header goStep={goStep} variant="signup" />
      <main className="step signup">
        <header className="step-head">
          <h1>Let's get you sorted</h1>
          <p className="lead">A few basics so the people you trust know who they're helping. Nobody sees this until you choose to share it.</p>
        </header>
        <div className="step-body"><ProfileForm /></div>
        <div className="signup-actions">
          <button className="btn btn-ghost" onClick={() => goStep('welcome')}><ArrowLeft size={16} /> Back</button>
          <span className="grow" />
          <button className="btn btn-primary" onClick={() => goStep('cat:money')}>Create my Sidekick <ArrowRight size={16} /></button>
        </div>
      </main>
    </div>
  );
}

function PreviewStep() {
  const { state } = useStore();
  const [id, setId] = useState(state.contacts[0]?.id);
  if (!state.contacts.length) return <p className="muted">No one to preview yet. Invite someone in "Your people".</p>;
  return (
    <>
      <div className="person-tabs">
        {state.contacts.map((c) => (
          <button key={c.id} className={'person-tab' + (c.id === id ? ' on' : '')} onClick={() => setId(c.id)}>
            <Avatar name={c.name} photo={c.photo} size={28} /> {c.name}
          </button>
        ))}
      </div>
      <ContactView key={id} contactId={id} embedded />
    </>
  );
}

// Cards near the left and right edges fade out as a whole (no gradient across a card).
function useEdgeFade() {
  const ref = useRef(null);
  useEffect(() => {
    let raf;
    const tick = () => {
      const box = ref.current;
      if (box) {
        const { left, right } = box.getBoundingClientRect();
        for (const card of box.querySelectorAll('.stage-card')) {
          const r = card.getBoundingClientRect();
          const centre = r.left + r.width / 2;
          const d = Math.min(centre - left, right - centre);
          card.style.opacity = Math.max(0, Math.min(1, d / (r.width * 0.9))).toFixed(3);
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  return ref;
}

function Welcome({ goStep }) {
  // The row is drawn twice so the slide can loop without a gap.
  const loop = [...STAGES, ...STAGES.map((s) => ({ ...s, copy: true }))];
  const marquee = useEdgeFade();
  return (
    <div className="journey">
      <Header goStep={goStep} variant="welcome" />

      <main className="welcome">
        <section className="welcome-hero">
          <h1>Far from home. Never out of the loop.</h1>
          <p className="welcome-lead">Your life abroad comes with a lot of moving parts. Sidekick brings your documents, contacts and essential details together, so the people you trust can find their way around when they need to. Your information, your rules.</p>
        </section>
      </main>

      <section className="marquee" ref={marquee} aria-label="What Sidekick does">
        <ol className="marquee-track">
          {loop.map((s) => (
            <li key={s.label + (s.copy ? '-copy' : '')} className="stage-card" aria-hidden={s.copy ? true : undefined}>
              <Shape name={s.shape} color={s.color} size={64} className="stage-shape" />
              <div>
                <strong>{s.label}{s.isNew && <span className="new-badge">New</span>}</strong>
                <small>{s.blurb}</small>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <div className="welcome-start">
        <button className="cta-btn" onClick={() => goStep('cat:money')}>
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
  const openTodos = state.todos.filter((t) => !t.done).length;

  const rows = [
    { stage: 0, step: 'cat:money', text: `${state.records.length} records${needs ? ` · ${needs} need a look` : ' · all up to date'}` },
    { stage: 1, step: 'mailbox', text: `${state.letters.length} letter${state.letters.length === 1 ? '' : 's'} · ${openTodos} open to-do${openTodos === 1 ? '' : 's'}` },
    { stage: 2, step: 'circle', text: `${state.contacts.length} people · ${accepted} accepted` },
    { stage: 3, step: state.contacts[0] ? 'perm:' + state.contacts[0].id : 'perm:none', text: state.contacts.map((c) => `${c.name.split(' ')[0]}: ${sharedNow(c)} sections now`).join(' · ') || 'No one yet' },
    { stage: 4, step: 'plan', text: gaps ? `${gaps} step${gaps > 1 ? 's' : ''} missing a detail` : 'Complete' },
    { stage: 5, step: 'preview', text: 'See what each person sees' },
  ];

  return (
    <main className="step">
      <section className="done-hero">
        <Ring value={pct} size={132} />
        <div>
          <p className="eyebrow">Summary</p>
          <h1>{pct === 100 ? `Your Sidekick is ready, ${state.profile.preferredName}.` : `Nearly there, ${state.profile.preferredName}.`}</h1>
          <p className="lead">{leftText(todo.length, openTodos)}</p>
        </div>
      </section>

      {state.todos.length > 0 && <TodoList />}

      {todo.length > 0 && (
        <section className="card">
          <h3>Still to set up</h3>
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
          <li>
            <Shape name="daisy" color="bonbon" size={34} className="stage-shape" />
            <div className="grow"><strong>About you</strong><small className="muted">{state.profile.legalName} · {state.profile.address}</small></div>
            <button className="btn btn-ghost sm" onClick={() => goStep('profile')}><Pencil size={14} /> Edit</button>
          </li>
          {rows.map((r) => {
            const S = STAGES[r.stage];
            return (
              <li key={r.stage}>
                <Shape name={S.shape} color={S.color} size={34} className="stage-shape" />
                <div className="grow"><strong>{S.label}</strong><small className="muted">{r.text}</small></div>
                <button className="btn btn-ghost sm" onClick={() => goStep(r.step)}><Pencil size={14} /> {r.stage >= 5 || r.stage === 1 ? 'Open' : 'Edit'}</button>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="card ai-card">
        <ShapeTile name="flower" color="zesty" size={48} />
        <div>
          <h3>Got a new letter?</h3>
          <p className="muted">Snap a photo. Sidekick translates it, explains what it means and adds anything you need to do to your to-do list.</p>
          <button className="btn btn-primary" onClick={() => goStep('mailbox')}>Open your mailbox</button>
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
    </main>
  );
}

// "3 things left: 1 to set up and 2 to-dos from your letters."
function leftText(setup, todos) {
  const n = setup + todos;
  if (!n) return 'Everything is in place and every to-do is done. We\'ll remind you when something needs a review.';
  const parts = [setup && `${setup} to set up`, todos && `${todos} to-do${todos > 1 ? 's' : ''} from your letters`].filter(Boolean);
  return `${n} thing${n > 1 ? 's' : ''} left: ${parts.join(' and ')}.`;
}
