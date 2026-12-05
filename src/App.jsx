import { useState } from 'react';
import { LayoutDashboard, FolderLock, Users, SlidersHorizontal, LifeBuoy, Settings, RotateCcw, Eye, Sparkles } from 'lucide-react';
import { useStore } from './store.jsx';
import Dashboard from './screens/Dashboard.jsx';
import LifeFile from './screens/LifeFile.jsx';
import TrustedCircle from './screens/TrustedCircle.jsx';
import Permissions from './screens/Permissions.jsx';
import EmergencyPlan from './screens/EmergencyPlan.jsx';
import ContactView from './screens/ContactView.jsx';
import DocumentReader from './screens/DocumentReader.jsx';
import SettingsModal from './screens/SettingsModal.jsx';

const NAV = [
  { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
  { id: 'lifefile', label: 'My Life File', icon: FolderLock },
  { id: 'circle', label: 'Trusted Circle', icon: Users },
  { id: 'permissions', label: 'Who sees what', icon: SlidersHorizontal },
  { id: 'plan', label: 'Emergency Plan', icon: LifeBuoy },
];

export default function App() {
  const { state, dispatch } = useStore();
  const [page, setPage] = useState('dashboard');
  const [param, setParam] = useState(null);
  const [viewAs, setViewAs] = useState(null);
  const [modal, setModal] = useState(null);

  // go('lifefile:health'), go('permissions:c1'), go('reader'), go('view:c1')
  const go = (target) => {
    const [p, arg = null] = target.split(':');
    if (p === 'reader' || p === 'settings') return setModal(p);
    if (p === 'view') return setViewAs(arg);
    setPage(p);
    setParam(arg);
    window.scrollTo({ top: 0 });
  };

  if (viewAs) {
    return <ContactView key={viewAs} contactId={viewAs} onExit={() => setViewAs(null)} onSwitch={setViewAs} />;
  }

  const Screen = { dashboard: Dashboard, lifefile: LifeFile, circle: TrustedCircle, permissions: Permissions, plan: EmergencyPlan }[page];

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">L</span>
          <div>
            <strong>LANDING</strong>
            <span>Life File</span>
          </div>
        </div>
        <nav>
          {NAV.map(({ id, label, icon: Icon }) => (
            <button key={id} className={'nav-item' + (page === id ? ' active' : '')} onClick={() => go(id)}>
              <Icon size={18} /> <span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-cta">
          <button className="btn btn-soft full" onClick={() => go('reader')}><Sparkles size={16} /> Add from a document</button>
        </div>
        <div className="sidebar-foot">
          <p className="eyebrow">Demo</p>
          <label className="view-as">
            <Eye size={15} />
            <select value="" onChange={(e) => e.target.value && go('view:' + e.target.value)} aria-label="See it as a trusted contact">
              <option value="">See it as…</option>
              {state.contacts.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.relationship})</option>)}
            </select>
          </label>
          <div className="foot-row">
            <button className="link-btn" onClick={() => go('settings')}><Settings size={14} /> Settings</button>
            <button className="link-btn" onClick={() => { if (confirm('Reset all demo data to Ayesha\'s starting point?')) dispatch({ type: 'reset' }); }}>
              <RotateCcw size={14} /> Reset demo
            </button>
          </div>
        </div>
      </aside>

      <main className="main">
        <div className="demo-banner">Prototype with fictional data. Don't enter real passports, bank or medical details.</div>
        <Screen go={go} param={param} key={page + (param || '')} />
      </main>

      {modal === 'reader' && <DocumentReader onClose={() => setModal(null)} go={go} />}
      {modal === 'settings' && <SettingsModal onClose={() => setModal(null)} />}
    </div>
  );
}
