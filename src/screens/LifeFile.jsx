import { useState } from 'react';
import { Plus, Pencil, Trash2, Phone, MapPin, Hash, User, Sparkles, Check, FileText } from 'lucide-react';
import { useStore, recordStatus, fieldName, fmtDate } from '../store.jsx';
import { CATEGORIES, KINDS } from '../data.js';
import { Modal, Field, StatusChip, Chip, Empty } from '../ui.jsx';

export default function LifeFile({ go, param }) {
  const { state, dispatch } = useStore();
  const [cat, setCat] = useState(param || 'profile');
  const [editing, setEditing] = useState(null);
  const records = state.records.filter((r) => r.category === cat);
  const current = CATEGORIES.find((c) => c.id === cat);

  const count = (id) => state.records.filter((r) => r.category === id);
  const flag = (id) => count(id).some((r) => recordStatus(r).key !== 'ok');

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow">My Life File</p>
          <h1>Your life abroad, organised</h1>
          <p className="lead">Only you can see this. Sharing happens in <button className="inline-link" onClick={() => go('permissions')}>Who sees what</button>.</p>
        </div>
        <div className="head-actions">
          <button className="btn btn-soft" onClick={() => go('reader')}><Sparkles size={16} /> From a document</button>
          {cat !== 'profile' && <button className="btn btn-primary" onClick={() => setEditing({ category: cat, kind: 'other', source: 'manual' })}><Plus size={16} /> Add record</button>}
        </div>
      </header>

      <div className="tabs" role="tablist">
        {CATEGORIES.map((c) => (
          <button key={c.id} role="tab" aria-selected={cat === c.id} className={'tab' + (cat === c.id ? ' on' : '')} onClick={() => setCat(c.id)}>
            {c.label}
            {c.id !== 'profile' && <span className="tab-count">{count(c.id).length}</span>}
            {flag(c.id) && <span className="dot" aria-label="needs attention" />}
          </button>
        ))}
      </div>

      <p className="muted section-blurb">{current.blurb}</p>

      {cat === 'profile' ? <ProfileForm /> : records.length === 0 ? (
        <Empty icon={FileText} title={`No ${current.label.toLowerCase()} records yet`}>
          Add one by hand, or paste a letter and let Life File fill it in.
        </Empty>
      ) : (
        <div className="record-grid">
          {records.map((r) => {
            const s = recordStatus(r);
            return (
              <article key={r.id} className="card record">
                <div className="record-top">
                  <div>
                    <span className="kind">{KINDS[r.kind] || 'Record'}{r.source === 'ai' && <Chip tone="ai"><Sparkles size={11} /> From document</Chip>}</span>
                    <h3>{r.title}</h3>
                    <p className="muted">{r.provider || <em>Provider missing</em>}</p>
                  </div>
                  <StatusChip status={s} />
                </div>
                <dl className="facts">
                  {r.reference && <div><Hash size={14} /><dd>{r.reference}</dd></div>}
                  <div className={!r.phone ? 'gap' : ''}><Phone size={14} /><dd>{r.phone || 'Phone number missing'}</dd></div>
                  {r.contactPerson && <div><User size={14} /><dd>{r.contactPerson}</dd></div>}
                  <div className={!r.docLocation ? 'gap' : ''}><MapPin size={14} /><dd>{r.docLocation || 'Where is the document kept?'}</dd></div>
                </dl>
                {r.notes && <p className="note">{r.notes}</p>}
                <div className="record-actions">
                  <span className="muted small">Review by {fmtDate(r.reviewDate) || '—'}</span>
                  <div>
                    {(s.key === 'review' || s.key === 'overdue') && (
                      <button className="btn btn-ghost sm" onClick={() => dispatch({ type: 'markReviewed', id: r.id })}><Check size={14} /> Still correct</button>
                    )}
                    <button className="btn btn-ghost sm" onClick={() => setEditing(r)}><Pencil size={14} /> {s.key === 'missing' ? 'Complete' : 'Edit'}</button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {editing && <RecordEditor record={editing} onClose={() => setEditing(null)} />}
    </div>
  );
}

export function RecordEditor({ record, onClose }) {
  const { dispatch } = useStore();
  const [r, setR] = useState({ title: '', provider: '', reference: '', phone: '', contactPerson: '', email: '', docLocation: '', reviewDate: '', notes: '', ...record });
  const set = (k) => (e) => setR({ ...r, [k]: e.target.value });
  const s = recordStatus(r);
  const isNew = !record.id;
  const save = () => { dispatch({ type: 'saveRecord', record: r }); onClose(); };

  return (
    <Modal title={isNew ? 'Add a record' : 'Edit record'} subtitle="Store where things are and who to call. Never passwords, PINs or full card numbers." onClose={onClose}
      footer={<>
        {!isNew && <button className="btn btn-danger-ghost" onClick={() => { if (confirm(`Delete "${r.title}"?`)) { dispatch({ type: 'deleteRecord', id: r.id }); onClose(); } }}><Trash2 size={15} /> Delete</button>}
        <span className="grow" />
        <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" disabled={!r.title.trim()} onClick={save}>Save</button>
      </>}>
      <div className="form-grid">
        <Field label="Title"><input value={r.title} onChange={set('title')} placeholder="e.g. Health insurance" autoFocus /></Field>
        <Field label="Section">
          <select value={r.category} onChange={set('category')}>
            {CATEGORIES.filter((c) => c.id !== 'profile').map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
        </Field>
        <Field label="Type">
          <select value={r.kind} onChange={set('kind')}>
            {Object.entries(KINDS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </Field>
        <Field label="Provider or organisation" missing={s.missing.includes('provider')}><input value={r.provider} onChange={set('provider')} /></Field>
        <Field label="Reference number" hint="Policy, customer or contract number. Not account passwords."><input value={r.reference} onChange={set('reference')} /></Field>
        <Field label="Phone number" missing={s.missing.includes('phone')}><input value={r.phone} onChange={set('phone')} inputMode="tel" /></Field>
        <Field label="Contact person"><input value={r.contactPerson} onChange={set('contactPerson')} /></Field>
        <Field label="Email"><input value={r.email} onChange={set('email')} inputMode="email" /></Field>
        <Field label="Where is the document kept?" missing={s.missing.includes('docLocation')} hint="So someone you trust can find it: a folder, an app, a drawer.">
          <input value={r.docLocation} onChange={set('docLocation')} />
        </Field>
        <Field label="Review by"><input type="date" value={r.reviewDate} onChange={set('reviewDate')} /></Field>
        <Field label="Notes"><textarea rows={3} value={r.notes} onChange={set('notes')} /></Field>
      </div>
      {s.missing.length > 0 && <p className="hint-box">Still missing: {s.missing.map(fieldName).join(', ')}. You can save now and add them later.</p>}
    </Modal>
  );
}

function ProfileForm() {
  const { state, dispatch } = useStore();
  const p = state.profile;
  const set = (k) => (e) => dispatch({ type: 'profile', values: { [k]: e.target.value } });
  const F = [
    ['legalName', 'Legal name'], ['preferredName', 'Preferred name'],
    ['address', 'Address in Germany'], ['phone', 'Phone'],
    ['university', 'University and programme'], ['employer', 'Employer'],
    ['homeCountry', 'Home country'], ['homeAddress', 'Home town'],
    ['languages', 'Languages you speak'],
  ];
  return (
    <div className="card">
      <div className="form-grid">
        {F.map(([k, label]) => <Field key={k} label={label}><input value={p[k] || ''} onChange={set(k)} /></Field>)}
      </div>
      <p className="muted small saved-note"><Check size={14} /> Saved automatically. Passport and ID numbers are deliberately not stored: write where the document is kept instead.</p>
    </div>
  );
}
