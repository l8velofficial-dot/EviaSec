import { useState, useEffect } from 'react';
import logo from './assets/LogoNobk.png';

interface Control {
  id: string;
  title: string;
  category: string;
  status?: 'Compliant' | 'Non-Compliant' | 'Partially Compliant' | 'Not Applicable';
}

function App() {
  const [currentPage, setCurrentPage] = useState<'dashboard' | 'controls'>('dashboard');
  const [controls, setControls] = useState<Control[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.api.getAllControls().then((data: Control[]) => {
      // Add mock status for now (will be stored in DB later)
      const withStatus = data.map(c => ({ ...c, status: 'Not Applicable' as const }));
      setControls(withStatus);
      setLoading(false);
    });
  }, []);

  const updateControlStatus = (id: string, status: Control['status']) => {
    setControls(prev => prev.map(c => c.id === id ? { ...c, status } : c));
    // TODO: save to database via IPC
  };

  const complianceScore = controls.length
    ? Math.round((controls.filter(c => c.status === 'Compliant' || c.status === 'Partially Compliant').length / controls.filter(c => c.status !== 'Not Applicable').length) * 100) || 0
    : 0;

  return (
    <div style={{ display: 'flex', height: '100vh', fontFamily: 'system-ui, sans-serif' }}>
      {/* Sidebar */}
      <aside style={{ width: '260px', background: '#1a1a1f', color: 'white', padding: '1.5rem 1rem' }}>
        <img src={logo} alt="EviaSec" style={{ width: '180px', marginBottom: '0.5rem' }} />
        <p style={{ fontSize: '0.8rem', color: '#888' }}>ISO 27001 Compliance</p>
        <nav style={{ marginTop: '2rem' }}>
          <button onClick={() => setCurrentPage('dashboard')} style={navButtonStyle(currentPage === 'dashboard')}>
            📊 Dashboard
          </button>
          <button onClick={() => setCurrentPage('controls')} style={navButtonStyle(currentPage === 'controls')}>
            📋 Annex A Controls
          </button>
        </nav>
        <div style={{ marginTop: 'auto', paddingTop: '2rem' }}>
          <div style={{ background: '#25252c', padding: '1rem', borderRadius: '10px', textAlign: 'center' }}>
            <span style={{ fontSize: '0.8rem', color: '#888' }}>Compliance Score</span>
            <h2 style={{ fontSize: '2rem', margin: '0.5rem 0', color: '#3b82f6' }}>{complianceScore}%</h2>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main style={{ flex: 1, background: '#0f0f12', color: 'white', padding: '2rem', overflowY: 'auto' }}>
        {currentPage === 'dashboard' && <Dashboard controls={controls} complianceScore={complianceScore} />}
        {currentPage === 'controls' && <ControlsTable controls={controls} onStatusChange={updateControlStatus} />}
      </main>
    </div>
  );
}

function Dashboard({ controls, complianceScore }: { controls: Control[]; complianceScore: number }) {
  const categories = ['Organizational', 'People', 'Physical', 'Technological'];
  const categoryScores = categories.map(cat => {
    const catControls = controls.filter(c => c.category === cat && c.status !== 'Not Applicable');
    const compliant = catControls.filter(c => c.status === 'Compliant' || c.status === 'Partially Compliant').length;
    return { category: cat, score: catControls.length ? Math.round((compliant / catControls.length) * 100) : 0 };
  });

  return (
    <div>
      <h1>Compliance Dashboard</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginTop: '2rem' }}>
        <StatCard label="Overall Compliance" value={`${complianceScore}%`} />
        <StatCard label="Total Controls" value={controls.length.toString()} />
        <StatCard label="Active Risks" value="0" />
      </div>
      <div style={{ marginTop: '2rem', background: '#1a1a1f', padding: '1.5rem', borderRadius: '12px' }}>
        <h2>Compliance by Category</h2>
        {categoryScores.map(cat => (
          <div key={cat.category} style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '1rem' }}>
            <span style={{ width: '140px' }}>{cat.category}</span>
            <div style={{ flex: 1, height: '8px', background: '#2a2a30', borderRadius: '4px' }}>
              <div style={{ width: `${cat.score}%`, height: '100%', background: '#3b82f6', borderRadius: '4px' }} />
            </div>
            <span style={{ width: '50px', textAlign: 'right' }}>{cat.score}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ background: '#1a1a1f', padding: '1.5rem', borderRadius: '12px', border: '1px solid #2a2a30' }}>
      <h3 style={{ fontSize: '0.9rem', color: '#888', marginBottom: '0.5rem' }}>{label}</h3>
      <div style={{ fontSize: '2.5rem', fontWeight: 'bold' }}>{value}</div>
    </div>
  );
}

function ControlsTable({ controls, onStatusChange }: { controls: Control[]; onStatusChange: (id: string, status: Control['status']) => void }) {
  return (
    <div>
      <h1>Annex A Controls</h1>
      <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1.5rem' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid #2a2a30' }}>
            <th style={{ textAlign: 'left', padding: '1rem' }}>ID</th>
            <th style={{ textAlign: 'left', padding: '1rem' }}>Title</th>
            <th style={{ textAlign: 'left', padding: '1rem' }}>Category</th>
            <th style={{ textAlign: 'left', padding: '1rem' }}>Status</th>
          </tr>
        </thead>
        <tbody>
          {controls.map(c => (
            <tr key={c.id} style={{ borderBottom: '1px solid #2a2a30' }}>
              <td style={{ padding: '1rem' }}><code>{c.id}</code></td>
              <td style={{ padding: '1rem' }}>{c.title}</td>
              <td style={{ padding: '1rem' }}>{c.category}</td>
              <td style={{ padding: '1rem' }}>
                <select
                  value={c.status}
                  onChange={(e) => onStatusChange(c.id, e.target.value as Control['status'])}
                  style={{
                    background: '#1a1a1f',
                    color: 'white',
                    border: '1px solid #2a2a30',
                    padding: '0.5rem',
                    borderRadius: '4px',
                    cursor: 'pointer',
                  }}
                >
                  <option value="Compliant">Compliant</option>
                  <option value="Partially Compliant">Partially Compliant</option>
                  <option value="Non-Compliant">Non-Compliant</option>
                  <option value="Not Applicable">Not Applicable</option>
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function navButtonStyle(active: boolean): React.CSSProperties {
  return {
    display: 'block',
    width: '100%',
    textAlign: 'left',
    background: active ? '#3b82f6' : 'transparent',
    border: 'none',
    color: 'white',
    padding: '0.75rem 1rem',
    borderRadius: '8px',
    cursor: 'pointer',
    marginBottom: '0.5rem',
    fontSize: '0.95rem',
  };
}

export default App;