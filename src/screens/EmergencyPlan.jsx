import { useState } from 'react';
import { ArrowUp, ArrowDown, AlertTriangle, CheckCircle2, Eye, BellRing, Printer } from 'lucide-react';
import { useStore, planSteps } from '../store.jsx';
import { Avatar, Switch, Field } from '../ui.jsx';

export default function EmergencyPlan({ go }) {
  const { state, dispatch } = useStore();
  const { plan } = state;
  const [missed, setMissed] = useState(false);
  const steps = planSteps(state);
  const gaps = steps.filter((s) => !s.ok);
  const order = plan.callOrder.map((id) => state.contacts.find((c) => c.id === id)).filter(Boolean);
  const setPlan = (values) => dispatch({ type: 'plan', values });

  const move = (i, d) => {
    const next = [...plan.callOrder];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    setPlan({ callOrder: next });
  };

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow">Emergency Plan</p>
          <h1>If something happens, here's where to begin</h1>
          <p className="lead">Built from your Life File. It updates itself when your records change.</p>
        </div>
        <div className="head-actions">
          <button className="btn btn-ghost" onClick={() => window.print()}><Printer size={16} /> Print</button>
          {order[0] && <button className="btn btn-soft" onClick={() => go('view:' + order[0].id)}><Eye size={16} /> See it as {order[0].name.split(' ')[0]}</button>}
        </div>
      </header>

      {gaps.length > 0 && (
        <div className="alert">
          <AlertTriangle size={18} />
          <div>
            <strong>{gaps.length} step{gaps.length > 1 ? 's are' : ' is'} missing a detail.</strong>
            <span> Your contacts would get stuck here: {gaps.map((g) => g.title.replace(/^Let |^Tell /, '')).join(', ')}.</span>
          </div>
        </div>
      )}

      <div className="grid-2 plan-grid">
        <section className="card">
          <h3>The plan</h3>
          <ol className="steps">
            {steps.map((s, i) => (
              <li key={s.id} className={s.ok ? '' : 'gap'}>
                <span className="step-n">{i + 1}</span>
                <div className="grow">
                  <strong>{s.title}</strong>
                  <small>{s.detail}</small>
                </div>
                {s.ok ? <CheckCircle2 size={18} className="ok-icon" /> : <button className="btn btn-ghost sm" onClick={() => go('lifefile:' + s.section)}>Add detail</button>}
              </li>
            ))}
          </ol>
        </section>

        <div className="stack">
          <section className="card">
            <h3>Who to call, in order</h3>
            <p className="muted small">Your local contact first is usually fastest. They can be there in person.</p>
            <ul className="order">
              {order.map((c, i) => (
                <li key={c.id}>
                  <span className="step-n">{i + 1}</span>
                  <Avatar name={c.name} size={32} />
                  <div className="grow"><strong>{c.name}</strong><small className="muted">{c.relationship} · {c.phone}</small></div>
                  <button className="icon-btn" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move up"><ArrowUp size={16} /></button>
                  <button className="icon-btn" disabled={i === order.length - 1} onClick={() => move(i, 1)} aria-label="Move down"><ArrowDown size={16} /></button>
                </li>
              ))}
            </ul>
          </section>

          <section className="card">
            <h3>In your own words</h3>
            <Field label="Instructions for the people you trust" hint="Who speaks which language, where the spare key is, who to tell first. Saved automatically.">
              <textarea rows={5} value={plan.instructions} onChange={(e) => setPlan({ instructions: e.target.value })} />
            </Field>
          </section>

          <section className="card">
            <h3><BellRing size={17} /> Check-in (optional)</h3>
            <p className="muted small">If you go quiet, someone checks on you. A missed check-in only sends a message, it never shares your records.</p>
            <Switch checked={plan.checkIn.enabled} onChange={(v) => setPlan({ checkIn: { ...plan.checkIn, enabled: v } })} label="Remind me to check in" />
            {plan.checkIn.enabled && (
              <div className="checkin">
                <Field label="Every">
                  <select value={plan.checkIn.days} onChange={(e) => setPlan({ checkIn: { ...plan.checkIn, days: Number(e.target.value) } })}>
                    {[1, 2, 3, 5, 7].map((d) => <option key={d} value={d}>{d} day{d > 1 ? 's' : ''}</option>)}
                  </select>
                </Field>
                <Field label="If I miss one, ask">
                  <select value={plan.checkIn.notify} onChange={(e) => setPlan({ checkIn: { ...plan.checkIn, notify: e.target.value } })}>
                    {state.contacts.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </Field>
                <button className="btn btn-ghost sm" onClick={() => { dispatch({ type: 'missedCheckIn' }); setMissed(true); }}>Simulate a missed check-in (demo)</button>
                {missed && <p className="hint-box">{state.contacts.find((c) => c.id === plan.checkIn.notify)?.name || 'Your contact'} got a message: "{state.profile.preferredName} missed a check-in. Could you reach out?" Nothing from your Life File was shared.</p>}
              </div>
            )}
          </section>
        </div>
      </div>

      <p className="boundary">Life File gives the people you trust organised information. It doesn't transfer money, grant bank access, replace a will or give anyone legal authority to act for you.</p>
    </div>
  );
}
