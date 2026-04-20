import React from 'react';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

const COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444'];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{ background: 'rgba(15, 23, 42, 0.9)', border: '1px solid rgba(255,255,255,0.1)', padding: '12px', borderRadius: '8px', color: 'white' }}>
        <p style={{ margin: 0, fontWeight: 'bold' }}>{label || payload[0].name}</p>
        <p style={{ margin: 0, color: payload[0].color }}>
          {`${payload[0].name === 'sales' ? 'Sales' : 'Value'}: ${payload[0].value.toLocaleString()}`}
        </p>
      </div>
    );
  }
  return null;
};

const DashboardCharts = ({ salesByYear, salesByConsole, genreDistribution }) => {
  return (
    <section className="charts-grid">
      {/* Line Chart - Sales over time */}
      <div className="glass-panel chart-container-large animate-fade-in" style={{ animationDelay: '0.1s' }}>
        <h3>Sales Trend Over Time</h3>
        <ResponsiveContainer width="100%" height="85%">
          <LineChart data={salesByYear} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
            <XAxis dataKey="name" stroke="#94a3b8" />
            <YAxis stroke="#94a3b8" tickFormatter={(value) => `${(value / 1000000).toFixed(0)}M`} />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Line type="monotone" dataKey="sales" stroke="#3b82f6" strokeWidth={3} activeDot={{ r: 8 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Bar Chart - Sales by Console */}
      <div className="glass-panel chart-container-small animate-fade-in" style={{ animationDelay: '0.2s' }}>
        <h3>Sales by Console</h3>
        <ResponsiveContainer width="100%" height="85%">
          <BarChart data={salesByConsole} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
            <XAxis dataKey="name" stroke="#94a3b8" />
            <YAxis stroke="#94a3b8" tickFormatter={(value) => `${(value / 1000000).toFixed(0)}M`} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="sales" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Pie Chart - Top Genres */}
      <div className="glass-panel chart-container-small animate-fade-in" style={{ animationDelay: '0.3s' }}>
        <h3>Top Genres</h3>
        <ResponsiveContainer width="100%" height="85%">
          <PieChart>
            <Pie
              data={genreDistribution}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={80}
              paddingAngle={5}
              dataKey="value"
            >
              {genreDistribution.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
};

export default DashboardCharts;
