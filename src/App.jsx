import { useState } from 'react';
import { useStore } from './store.jsx';
import Journey from './Journey.jsx';
import DocumentReader from './screens/DocumentReader.jsx';
import SettingsModal from './screens/SettingsModal.jsx';

export default function App() {
  const { dispatch } = useStore();
  const [modal, setModal] = useState(null);

  // Links from inside modals: 'lifefile:health' opens that section, 'settings' opens Settings.
  const go = (target) => {
    const [p, arg] = target.split(':');
    if (p === 'settings' || p === 'reader') return setModal(p);
    if (p === 'lifefile') dispatch({ type: 'step', step: 'cat:' + arg });
  };

  return (
    <>
      <div className="demo-banner">Prototype with fictional data. Don't enter real passports, bank or medical details.</div>
      <Journey openModal={setModal} />
      {modal === 'reader' && <DocumentReader onClose={() => setModal(null)} go={go} />}
      {modal === 'settings' && <SettingsModal onClose={() => setModal(null)} />}
    </>
  );
}
