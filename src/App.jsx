import { useState } from 'react';
import { useStore } from './store.jsx';
import Journey from './Journey.jsx';
import DocumentReader from './screens/DocumentReader.jsx';

export default function App() {
  const { dispatch } = useStore();
  const [modal, setModal] = useState(null);

  // Links from inside modals: 'lifefile:health' opens that section.
  const go = (target) => {
    const [p, arg] = target.split(':');
    if (p === 'reader') return setModal(p);
    if (p === 'lifefile') dispatch({ type: 'step', step: 'cat:' + arg });
  };

  return (
    <>
      <Journey openModal={setModal} />
      {modal === 'reader' && <DocumentReader onClose={() => setModal(null)} go={go} />}
    </>
  );
}
