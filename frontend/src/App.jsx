import { useState, useEffect } from 'react';
import axios from 'axios';
import { Activity, Gamepad2, Star, TrendingUp } from 'lucide-react';
import KPICard from './components/KPICard';
import DashboardCharts from './components/DashboardCharts';
import DataTable from './components/DataTable';
import AIChat from './components/AIChat';
import DataExplorer from './components/DataExplorer';
import { LayoutDashboard, Table } from 'lucide-react';
import './App.css';

const API_URL = 'http://localhost:5000/api';

function App() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [consoleFilter, setConsoleFilter] = useState('All');
  const [yearFilter, setYearFilter] = useState('All');
  const [genreFilter, setGenreFilter] = useState('All');
  const [activeTab, setActiveTab] = useState('dashboard');

  const availableConsoles = ['All', 'PS3', 'PS4', 'PS5'];
  
  // Create year list dynamically from 2006 to 2024
  const availableYears = ['All', ...Array.from({length: 19}, (_, i) => (2006 + i).toString())];

  const [error, setError] = useState(null);

  useEffect(() => {
    fetchData();
  }, [consoleFilter, yearFilter, genreFilter]);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.post(`${API_URL}/data`, {
        filters: {
          console: consoleFilter,
          year: yearFilter,
          genre: genreFilter
        }
      });
      setData(response.data);
    } catch (error) {
      console.error('Error fetching data:', error);
      setError('Unable to connect to the backend server. Please make sure it is running.');
    }
    setLoading(false);
  };

  const handleConsoleChange = (e) => setConsoleFilter(e.target.value);
  const handleYearChange = (e) => setYearFilter(e.target.value);
  const handleGenreChange = (e) => setGenreFilter(e.target.value);

  if (loading && !data) {
    return (
      <div className="app-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <h2 className="animate-fade-in">Loading Dashboard Data...</h2>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="app-container" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: '100vh', textAlign: 'center' }}>
        <h2 className="animate-fade-in" style={{ color: '#f43f5e' }}>Connection Error</h2>
        <p style={{ color: 'var(--text-muted)', marginTop: '16px' }}>{error}</p>
        <button onClick={fetchData} className="filter-select" style={{ marginTop: '24px' }}>Retry Connection</button>
      </div>
    );
  }

  return (
    <div className="app-container animate-fade-in">
      <header className="dashboard-header">
        <div>
          <h1>PlayStation Analytics</h1>
          <h2>AI-Powered Insights Dashboard</h2>
        </div>
        
        <div className="filters-bar">
          <select className="filter-select" value={consoleFilter} onChange={handleConsoleChange}>
            {availableConsoles.map(c => <option key={c} value={c}>{c === 'All' ? 'All Consoles' : c}</option>)}
          </select>
          <select className="filter-select" value={yearFilter} onChange={handleYearChange}>
            {availableYears.map(y => <option key={y} value={y}>{y === 'All' ? 'All Years' : y}</option>)}
          </select>
          <select className="filter-select" value={genreFilter} onChange={handleGenreChange}>
            {data?.availableGenres ? data.availableGenres.map(g => <option key={g} value={g}>{g === 'All' ? 'All Genres' : g}</option>) : <option value="All">All Genres</option>}
          </select>
        </div>
      </header>

      <nav className="dashboard-nav">
        <button 
          className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => setActiveTab('dashboard')}
        >
          <LayoutDashboard size={20} />
          <span>Dashboard</span>
        </button>
        <button 
          className={`nav-item ${activeTab === 'explorer' ? 'active' : ''}`}
          onClick={() => setActiveTab('explorer')}
        >
          <Table size={20} />
          <span>Data Explorer</span>
        </button>
      </nav>

      <div className="dashboard-content">
        <main className="main-column">
          {activeTab === 'dashboard' ? (
            <>
              {/* KPIs */}
              <section className="kpi-grid">
                <KPICard 
                  title="Total Sales" 
                  value={`${(data.summary.totalSales / 1000000).toFixed(2)}M`} 
                  subtext="Units Shipped / Sold"
                  icon={<TrendingUp size={24} color="#3b82f6" />}
                />
                <KPICard 
                  title="Games Tracked" 
                  value={data.summary.gamesCount.toLocaleString()} 
                  subtext="In current view"
                  icon={<Gamepad2 size={24} color="#8b5cf6" />}
                />
                <KPICard 
                  title="Average Sales" 
                  value={`${(data.summary.averageSales / 1000000).toFixed(2)}M`} 
                  subtext="Per Game"
                  icon={<Activity size={24} color="#f43f5e" />}
                />
                <KPICard 
                  title="Average Rating" 
                  value={data.summary.averageRating} 
                  subtext="Out of 5.0"
                  icon={<Star size={24} color="#10b981" />}
                />
                <KPICard 
                  title="Top Performer" 
                  value={data.summary.topGames[0]?.name || '-'} 
                  subtext={`${((data.summary.topGames[0]?.sales || 0) / 1000000).toFixed(2)}M Sales`}
                  icon={<Activity size={24} color="#f59e0b" />}
                />
              </section>

              {/* Charts */}
              <DashboardCharts 
                salesByYear={data.salesByYear} 
                salesByConsole={data.salesByConsole} 
                genreDistribution={data.genreDistribution} 
              />
            </>
          ) : (
            <DataExplorer tableData={data.tableData} />
          )}
        </main>

        <aside className="side-column">
          {/* AI Chat */}
          <section className="glass-panel chat-container">
            <h3>AI Data Assistant</h3>
            <AIChat filters={{ console: consoleFilter, year: yearFilter, genre: genreFilter }} apiUrl={API_URL} />
          </section>
        </aside>
      </div>
    </div>
  );
}

export default App;
