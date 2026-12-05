import { useState } from 'react';
import { useStore } from '../store.jsx';
import { Modal, Field } from '../ui.jsx';

export default function SettingsModal({ onClose }) {
  const { state, dispatch } = useStore();
  const [key, setKey] = useState(state.settings.apiKey);
  const save = () => { dispatch({ type: 'settings', values: { apiKey: key.trim() } }); onClose(); };

  return (
    <Modal title="Settings" subtitle="For the hackathon demo." onClose={onClose}
      footer={<>
        {state.settings.apiKey && <button className="btn btn-danger-ghost" onClick={() => { dispatch({ type: 'settings', values: { apiKey: '' } }); onClose(); }}>Remove key</button>}
        <span className="grow" />
        <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" onClick={save}>Save</button>
      </>}>
      <Field label="Claude API key (optional)" hint="Lets the mailbox read photos of your own letters, and the document reader read any text you paste. Without it, the sample letters still work. The key stays in this browser only. Use your own key, and never put it in the code or the repo.">
        <input type="password" value={key} onChange={(e) => setKey(e.target.value)} placeholder="sk-ant-…" autoComplete="off" />
      </Field>
      <p className="hint-box">Prototype only: a real launch would call Claude from a server, so users never handle keys.</p>
      <div className="settings-row">
        <div className="grow">
          <strong>Demo data</strong>
          <small className="muted">Start again from Ayesha's example. Your changes in this browser are cleared.</small>
        </div>
        <button className="btn btn-ghost sm" onClick={() => { if (confirm('Reset the demo to Ayesha\'s starting point?')) { dispatch({ type: 'reset' }); onClose(); } }}>Reset demo</button>
      </div>
    </Modal>
  );
}
