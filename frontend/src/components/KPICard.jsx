import React from 'react';

const KPICard = ({ title, value, subtext, icon }) => {
  return (
    <div className="glass-panel kpi-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h4>{title}</h4>
          <div className="kpi-value">{value}</div>
          <div className="kpi-subtext">{subtext}</div>
        </div>
        <div style={{ padding: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '50%' }}>
          {icon}
        </div>
      </div>
    </div>
  );
};

export default KPICard;
