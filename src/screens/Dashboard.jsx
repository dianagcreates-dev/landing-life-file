import { CheckCircle2, Circle, ArrowRight, Sparkles, CalendarClock, Eye } from 'lucide-react';
import { useStore, essentials, completion, recordStatus, timeAgo, fmtDate } from '../store.jsx';
import { LEVELS } from '../data.js';
import { Ring, Avatar, Chip, StatusChip } from '../ui.jsx';

export default function Dashboard({ go }) {
  const { state } = useStore();
  const pct = completion(state);
  const ess = essentials(state);
  const todo = ess.filter((e) => !e.done);
  const reviews = state.records
    .map((r) => ({ r, s: recordStatus(r) }))
    .filter(({ s }) => s.key !== 'ok')
    .sort((a, b) => (a.r.reviewDate || '').localeCompare(b.r.reviewDate || ''));

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow">Overview</p>
          <h1>Hi {state.profile.preferredName}, your life in Berlin is {pct >= 80 ? 'well organised' : 'taking shape'}.</h1>
          <p className="lead">Everything important in one place, and you decide who sees what.</p>
        </div>
      </header>

      <section className="grid-2">
        <div className="card hero-card">
          <Ring value={pct} />
          <div className="hero-copy">
            <h3>Life File readiness</h3>
            <p className="muted">{ess.length - todo.length} of {ess.length} essentials in place. {todo.length ? 'A few small things left.' : 'Nice work. Review it every few months.'}</p>
            <ul className="checklist">
              {ess.map((e) => (
                <li key={e.id} className={e.done ? 'done' : ''}>
                  {e.done ? <CheckCircle2 size={17} /> : <Circle size={17} />}
                  <div>
                    <span>{e.label}</span>
                    {!e.done && e.hint && <small className="muted">{e.hint}</small>}
                  </div>
                  {!e.done && <button className="link-btn" onClick={() => go(e.go)}>Fix <ArrowRight size={13} /></button>}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="stack">
          <div className="card ai-card">
            <div className="ai-icon"><Sparkles size={20} /></div>
            <div>
              <h3>Got a letter you don't fully understand?</h3>
              <p className="muted">Paste it in. Life File explains it in plain English, finds the dates and fills in the record for you to check.</p>
              <button className="btn btn-primary" onClick={() => go('reader')}>Read a document</button>
            </div>
          </div>

          <div className="card">
            <div className="card-head">
              <h3>Trusted Circle</h3>
              <button className="link-btn" onClick={() => go('circle')}>Manage <ArrowRight size={13} /></button>
            </div>
            <ul className="people">
              {state.contacts.map((c) => (
                <li key={c.id}>
                  <Avatar name={c.name} />
                  <div className="grow">
                    <strong>{c.name}</strong>
                    <small className="muted">{c.relationship} · {LEVELS[c.level].name}</small>
                  </div>
                  {c.status === 'invited' ? <Chip tone="warn">Invited</Chip> : <Chip tone="ok">Active</Chip>}
                  <button className="icon-btn" title={`See what ${c.name} sees`} onClick={() => go('view:' + c.id)}><Eye size={16} /></button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="grid-2">
        <div className="card">
          <div className="card-head">
            <h3><CalendarClock size={17} /> Coming up</h3>
            <button className="link-btn" onClick={() => go('lifefile')}>All records <ArrowRight size={13} /></button>
          </div>
          {reviews.length === 0 ? <p className="muted">Nothing to review right now.</p> : (
            <ul className="rows">
              {reviews.slice(0, 5).map(({ r, s }) => (
                <li key={r.id} onClick={() => go('lifefile:' + r.category)} className="clickable">
                  <div className="grow">
                    <strong>{r.title}</strong>
                    <small className="muted">{s.key === 'missing' ? `Missing: ${s.missing.length} detail${s.missing.length > 1 ? 's' : ''}` : `${r.provider} · review by ${fmtDate(r.reviewDate)}`}</small>
                  </div>
                  <StatusChip status={s} />
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card">
          <div className="card-head">
            <h3>Access history</h3>
            <span className="muted small">Only you see this</span>
          </div>
          <ul className="timeline">
            {state.activity.slice(0, 5).map((a) => (
              <li key={a.id}><span>{a.text}</span><small className="muted">{timeAgo(a.at)}</small></li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
