import { useState } from 'react';
import { Shape, ShapeTile } from '../Shapes.jsx';
import { useStore, fmtDate } from '../store.jsx';
import { readDocument } from '../ai.js';
import { SAMPLE_DOCS, CATEGORIES, KINDS } from '../data.js';
import { Modal, Field, Chip } from '../ui.jsx';

const STEPS = ['Reading the document', 'Finding the provider and reference', 'Looking for dates and amounts', 'Removing sensitive numbers'];

export default function DocumentReader({ onClose, go }) {
  const { state, dispatch } = useStore();
  const apiKey = state.settings.apiKey;
  const [text, setText] = useState('');
  const [sampleId, setSampleId] = useState(null);
  const [phase, setPhase] = useState('input'); // input | working | result | error
  const [step, setStep] = useState(0);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const pickSample = (d) => { setText(d.text); setSampleId(d.id); };
  const onType = (e) => { setText(e.target.value); setSampleId(null); };

  const run = async () => {
    setPhase('working'); setStep(0);
    const timer = setInterval(() => setStep((s) => Math.min(s + 1, STEPS.length - 1)), 550);
    try {
      const r = await readDocument({ text, sampleId, apiKey });
      setResult({ ...r, docLocation: '', reviewDate: r.keyDates?.[0]?.date || '' });
      setPhase('result');
    } catch (e) {
      setError(e.message === 'NO_KEY'
        ? 'Reading your own text needs a Claude API key (Settings). The three sample letters work without one.'
        : e.message === 'REFUSED' ? 'This document could not be read. Try another one, or add the record by hand.'
          : `Something went wrong: ${e.message}. You can still add the record by hand.`);
      setPhase('error');
    } finally {
      clearInterval(timer);
    }
  };

  const save = () => {
    const { category, kind, title, provider, reference, phone, contactPerson, email, docLocation, reviewDate, summary, actions } = result;
    dispatch({
      type: 'saveRecord',
      record: { category, kind, title, provider, reference, phone, contactPerson, email, docLocation, reviewDate, notes: [summary, ...actions].join(' '), source: 'ai' },
    });
    onClose();
    go('lifefile:' + category);
  };

  const set = (k) => (e) => setResult({ ...result, [k]: e.target.value });

  return (
    <Modal wide title="Add from a document" subtitle="Paste a letter, email or contract, in German or English. You check everything before it's saved."
      onClose={onClose}
      footer={phase === 'result' ? <>
        <button className="btn btn-ghost" onClick={() => setPhase('input')}>Read another</button>
        <span className="grow" />
        <button className="btn btn-ghost" onClick={onClose}>Discard</button>
        <button className="btn btn-primary" onClick={save} disabled={!result.title}>Save to my Sidekick</button>
      </> : phase === 'input' || phase === 'error' ? <>
        <span className="mode">{apiKey ? <><Shape name="sparkle" color="tango" size={14} /> Live: Claude reads your text</> : <><Shape name="asterisk" color="inky" size={13} /> Demo mode: sample letters only</>}</span>
        <span className="grow" />
        <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" onClick={run} disabled={!text.trim()}><Shape name="sparkle" color="tango" size={15} /> Read it for me</button>
      </> : null}>

      {(phase === 'input' || phase === 'error') && (
        <>
          <p className="field-label">Try a sample letter (fictional)</p>
          <div className="samples">
            {SAMPLE_DOCS.map((d) => (
              <button key={d.id} className={'sample' + (sampleId === d.id ? ' on' : '')} onClick={() => pickSample(d)}>
                <Shape name="quarter" color="bonbon" size={16} /> <span>{d.label}</span> <small>{d.lang}</small>
              </button>
            ))}
          </div>
          <Field label="Or paste the text">
            <textarea className="doc-input" rows={11} value={text} onChange={onType} placeholder="Paste the letter here…" />
          </Field>
          {phase === 'error' && <p className="hint-box warn">{error}{error.includes('Settings') && <> <button className="inline-link" onClick={() => go('settings')}>Open Settings</button></>}</p>}
        </>
      )}

      {phase === 'working' && (
        <div className="working">
          <Shape name="sun" color="bonbon" size={44} className="spin" />
          <ul>
            {STEPS.map((s, i) => <li key={s} className={i < step ? 'done' : i === step ? 'now' : ''}>{s}</li>)}
          </ul>
        </div>
      )}

      {phase === 'result' && result && (
        <div className="reading">
          <div className="reading-summary">
            <ShapeTile name="burst" color="bonbon" size={40} />
            <div>
              <p className="eyebrow">What this is {result.mode === 'demo' && <Chip>Demo reading</Chip>}</p>
              <p className="summary">{result.summary}</p>
            </div>
          </div>

          <div className="grid-2 tight">
            {result.keyDates?.length > 0 && (
              <div className="mini-card">
                <h4><Shape name="sun" color="tango" size={15} /> Key dates</h4>
                <ul>{result.keyDates.map((d) => <li key={d.label}><strong>{fmtDate(d.date) || d.date}</strong> {d.label}</li>)}</ul>
              </div>
            )}
            {result.actions?.length > 0 && (
              <div className="mini-card">
                <h4><Shape name="stairs" color="inky" size={14} /> You may need to</h4>
                <ul>{result.actions.map((a) => <li key={a}>{a}</li>)}</ul>
              </div>
            )}
          </div>

          <h4 className="check-title">Check the record before saving</h4>
          <div className="form-grid">
            <Field label="Title"><input value={result.title} onChange={set('title')} /></Field>
            <Field label="Section">
              <select value={result.category} onChange={set('category')}>
                {CATEGORIES.filter((c) => c.id !== 'profile').map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
              </select>
            </Field>
            <Field label="Type">
              <select value={result.kind} onChange={set('kind')}>
                {Object.entries(KINDS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </Field>
            <Field label="Provider"><input value={result.provider} onChange={set('provider')} /></Field>
            <Field label="Reference"><input value={result.reference} onChange={set('reference')} /></Field>
            <Field label="Phone"><input value={result.phone} onChange={set('phone')} /></Field>
            <Field label="Where will you keep this letter?" hint="Only you know this. It helps the people you trust find it." missing={!result.docLocation}>
              <input value={result.docLocation} onChange={set('docLocation')} placeholder="e.g. blue folder, desk drawer" />
            </Field>
            <Field label="Review by"><input type="date" value={result.reviewDate} onChange={set('reviewDate')} /></Field>
          </div>

          {(result.notFound?.length > 0 || result.redacted?.length > 0) && (
            <div className="grid-2 tight">
              {result.notFound?.length > 0 && (
                <p className="hint-box"><Shape name="asterisk" color="inky" size={15} /> Not in the document, so left empty: {result.notFound.join(', ')}.</p>
              )}
              {result.redacted?.length > 0 && (
                <p className="hint-box"><Shape name="dome" color="inky" size={15} /> Kept out on purpose: {result.redacted.join('; ')}.</p>
              )}
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}
