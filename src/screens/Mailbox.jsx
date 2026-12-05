import { useRef, useState } from 'react';
import { Camera, Upload, Check, ChevronDown, Trash2, Languages, CalendarClock, ShieldCheck } from 'lucide-react';
import { useStore, daysUntil, fmtDate, timeAgo } from '../store.jsx';
import { LETTER_SAMPLES, CATEGORIES } from '../data.js';
import { readLetter, photoToJpeg } from '../ai.js';
import { Shape } from '../Shapes.jsx';

const BASE = import.meta.env.BASE_URL;
const catName = (id) => CATEGORIES.find((c) => c.id === id)?.label || id;

// Mailbox: photograph a letter, get it translated, and turn what it asks into to-dos.
export function MailboxStep({ openModal }) {
  const { state, dispatch } = useStore();
  const [phase, setPhase] = useState('idle'); // idle | reading | review | error
  const [photo, setPhoto] = useState(null); // { src, sampleId?, data?, mediaType? }
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const fileRef = useRef(null);
  const camRef = useRef(null);

  const read = async (p) => {
    setPhoto(p); setPhase('reading'); setError('');
    try {
      let send = p;
      // With a key, sample letters go to Claude like any photo.
      if (p.sampleId && state.settings.apiKey) {
        const j = await photoToJpeg(await (await fetch(p.src)).blob());
        send = { ...p, data: j.data, mediaType: j.mediaType };
      }
      const r = await readLetter({ photo: send, sampleId: p.sampleId, apiKey: state.settings.apiKey });
      setResult({ ...r, picked: r.todos.map(() => true), saveRecord: !!r.title && r.kind !== 'other' });
      setPhase('review');
    } catch (e) {
      setError(e.message === 'NO_KEY'
        ? 'Reading your own photos needs a Claude API key (Demo settings). The two sample letters work without one.'
        : e.message === 'REFUSED' ? 'This photo couldn\'t be read. Try another one.' : `Something went wrong: ${e.message}`);
      setPhase('error');
    }
  };

  const onFile = async (e) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    try {
      const j = await photoToJpeg(f);
      read({ src: j.dataUrl, data: j.data, mediaType: j.mediaType });
    } catch (err) { setError(err.message); setPhase('error'); }
  };

  const save = () => {
    const todos = result.todos.filter((_, i) => result.picked[i]);
    dispatch({
      type: 'addLetter',
      // Uploaded photos stay out of storage (they can be several MB); samples keep their picture.
      letter: { sampleId: photo.sampleId || '', image: photo.image || '', sender: result.sender, subject: result.subject, language: result.language,
        needsAction: todos.length > 0, category: result.category, summary: result.summary, translation: result.translation },
      todos,
    });
    if (result.saveRecord) {
      dispatch({ type: 'saveRecord', record: { category: result.category, kind: result.kind, title: result.title, provider: result.provider,
        reference: result.reference, phone: result.phone, contactPerson: '', email: '', docLocation: 'Letter in your Sidekick mailbox',
        reviewDate: new Date(Date.now() + 180 * 86400000).toISOString().slice(0, 10), notes: result.summary, source: 'ai' } });
    }
    setPhase('idle'); setResult(null); setPhoto(null);
  };

  return (
    <div className="mailbox">
      {phase === 'idle' || phase === 'error' ? (
        <section className="card snap-card">
          <div className="snap-main">
            <Shape name="flower" color="zesty" size={56} className="stage-shape" />
            <div>
              <h3>Snap a letter</h3>
              <p className="muted">Take a photo of the whole page. Sidekick translates it, explains what it means and adds anything you need to do to your to-do list.</p>
            </div>
          </div>
          <div className="snap-actions">
            <button className="btn btn-primary" onClick={() => camRef.current.click()}><Camera size={16} /> Take a photo</button>
            <button className="btn btn-ghost" onClick={() => fileRef.current.click()}><Upload size={16} /> Upload a picture</button>
            <input ref={camRef} type="file" accept="image/*" capture="environment" hidden onChange={onFile} />
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={onFile} />
          </div>
          <div className="samples">
            <span className="muted small">Or try a sample letter:</span>
            {LETTER_SAMPLES.map((s) => (
              <button key={s.id} className="sample-thumb" onClick={() => read({ src: BASE + s.image, image: s.image, sampleId: s.id })}>
                <img src={BASE + s.image} alt="" /><span>{s.label}</span>
              </button>
            ))}
          </div>
          {phase === 'error' && (
            <p className="warn-text">{error} {error.includes('API key') && <button className="inline-link" onClick={() => openModal('settings')}>Open settings</button>}</p>
          )}
          <p className="muted small privacy-note"><ShieldCheck size={14} /> Bank numbers are shortened automatically. Your photo isn't shared with anyone.</p>
        </section>
      ) : phase === 'reading' ? (
        <section className="card reading-card">
          <img className="letter-photo" src={photo.src} alt="Your letter" />
          <div className="reading-steps">
            <Shape name="sun" color="zesty" size={44} className="spin" />
            <h3>Reading your letter…</h3>
            <ul className="muted"><li>Reading the German</li><li>Translating into English</li><li>Looking for dates and things to do</li></ul>
          </div>
        </section>
      ) : (
        <section className="card review-card">
          <img className="letter-photo" src={photo.src} alt="Your letter" />
          <div className="review-body">
            <p className="eyebrow">{result.mode === 'demo' ? 'Sample reading' : 'Read by Claude'} · check before saving</p>
            <h3>{result.subject || 'Letter'}</h3>
            <p className="muted small">From {result.sender || 'unknown sender'}{result.letterDate && ` · ${fmtDate(result.letterDate)}`}</p>
            <p className="summary">{result.summary}</p>

            {result.todos.length > 0 ? (
              <>
                <h4>Add to your to-do list</h4>
                <ul className="todo-pick">
                  {result.todos.map((t, i) => (
                    <li key={i}>
                      <label>
                        <input type="checkbox" checked={result.picked[i]} onChange={() => setResult({ ...result, picked: result.picked.map((p, j) => (j === i ? !p : p)) })} />
                        <span>{t.text}{t.due && <small className="muted"> · by {fmtDate(t.due)}</small>}</span>
                      </label>
                    </li>
                  ))}
                </ul>
              </>
            ) : <p className="ok-text"><Check size={15} /> Nothing to do: this one is just for your information.</p>}

            <details className="translation">
              <summary><Languages size={15} /> Full English translation</summary>
              <pre>{result.translation}</pre>
            </details>

            {result.redacted?.length > 0 && <p className="muted small"><ShieldCheck size={14} /> {result.redacted.join(' · ')}</p>}

            {result.title && result.kind !== 'other' && (
              <label className="also-save">
                <input type="checkbox" checked={result.saveRecord} onChange={() => setResult({ ...result, saveRecord: !result.saveRecord })} />
                <span>Also add "{result.title}" to your essentials ({catName(result.category)})</span>
              </label>
            )}

            <div className="review-actions">
              <button className="btn btn-ghost" onClick={() => { setPhase('idle'); setResult(null); }}>Discard</button>
              <button className="btn btn-primary" onClick={save}><Check size={16} /> Save to mailbox</button>
            </div>
          </div>
        </section>
      )}

      <div className="mailbox-cols">
        <TodoList />
        <LetterList />
      </div>
    </div>
  );
}

export function TodoList({ compact }) {
  const { state, dispatch } = useStore();
  const open = state.todos.filter((t) => !t.done).sort((a, b) => (a.due || '9999').localeCompare(b.due || '9999'));
  const done = state.todos.filter((t) => t.done);
  const list = compact ? open : [...open, ...done];
  const from = (t) => state.letters.find((l) => l.id === t.letterId)?.sender;

  return (
    <section className="card todo-card">
      <div className="card-head"><h3>To-do list</h3><span className="muted small">{open.length} open</span></div>
      {!list.length ? <p className="muted">Nothing to do. Nice.</p> : (
        <ul className="todos">
          {list.map((t) => {
            const d = daysUntil(t.due);
            return (
              <li key={t.id} className={t.done ? 'done' : ''}>
                <label>
                  <input type="checkbox" checked={t.done} onChange={() => dispatch({ type: 'toggleTodo', id: t.id })} />
                  <span>
                    {t.text}
                    <small className="muted">
                      {t.due && <span className={!t.done && d <= 14 ? 'due soon' : 'due'}><CalendarClock size={12} /> {fmtDate(t.due)}{!t.done && d >= 0 && d <= 14 ? ` · in ${d} day${d === 1 ? '' : 's'}` : ''}{!t.done && d < 0 ? ' · overdue' : ''}</span>}
                      {from(t) && <> · {from(t)}</>}
                    </small>
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

function LetterList() {
  const { state, dispatch } = useStore();
  const [openId, setOpenId] = useState(null);
  return (
    <section className="card letters-card">
      <div className="card-head"><h3>Your letters</h3><span className="muted small">{state.letters.length}</span></div>
      {!state.letters.length ? <p className="muted">No letters yet. Snap the next one that arrives.</p> : (
        <ul className="letters">
          {state.letters.map((l) => (
            <li key={l.id}>
              <button className="letter-row" onClick={() => setOpenId(openId === l.id ? null : l.id)} aria-expanded={openId === l.id}>
                {l.image ? <img src={BASE + l.image} alt="" /> : <span className="letter-ph"><Shape name="flower" color="zesty" size={26} /></span>}
                <span className="grow">
                  <strong>{l.subject}</strong>
                  <small className="muted">{l.sender} · {timeAgo(l.receivedAt)}</small>
                </span>
                <span className={'tag ' + (l.needsAction ? 'act' : 'info')}>{l.needsAction ? 'Needs action' : 'Just info'}</span>
                <ChevronDown size={16} className="chev" />
              </button>
              {openId === l.id && (
                <div className="letter-detail">
                  <p>{l.summary}</p>
                  <details className="translation"><summary><Languages size={15} /> English translation</summary><pre>{l.translation}</pre></details>
                  <button className="btn btn-danger-ghost sm" onClick={() => { if (confirm('Delete this letter and its to-dos?')) dispatch({ type: 'deleteLetter', id: l.id }); }}><Trash2 size={14} /> Delete</button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
