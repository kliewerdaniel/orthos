import React, { useState } from 'react';
import GraphEditor from './pages/GraphEditor.tsx';
import PersonaManager from './pages/PersonaManager.tsx';
import ExecutionInterface from './pages/ExecutionInterface.tsx';
import TraceViewer from './pages/TraceViewer.tsx';
import Dashboard from './pages/Dashboard.tsx';

function App() {
  const [activeTab, setActiveTab] = useState('graph-editor');
  const tabs = [
    { id: 'graph-editor', label: 'Graph Editor', component: GraphEditor },
    { id: 'personas', label: 'Personas', component: PersonaManager },
    { id: 'execute', label: 'Execute', component: ExecutionInterface },
    { id: 'traces', label: 'Traces', component: TraceViewer },
    { id: 'dashboard', label: 'Dashboard', component: Dashboard },
  ];

  const ActiveComponent = tabs.find(tab => tab.id === activeTab)?.component || GraphEditor;

  return (
    <div className="app-container">
      <header className="header">
        <h1>🧠 ORTHOS - Cognitive Graph System</h1>
        <div className="system-status">
          <span className="status-indicator status-success"></span>
          System Online
        </div>
      </header>

      <div className="tabs">
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={activeTab === tab.id ? 'active' : ''}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="content-area">
        <ActiveComponent />
      </div>
    </div>
  );
}

export default App;