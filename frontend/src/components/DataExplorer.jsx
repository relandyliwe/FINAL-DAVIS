import React, { useState } from 'react';
import { Search, Table as TableIcon } from 'lucide-react';
import DataTable from './DataTable';

const DataExplorer = ({ tableData }) => {
  const [searchTerm, setSearchTerm] = useState('');

  // Filtering data based on search term
  const filteredData = tableData.filter(item => 
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.publisher.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.console.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="data-explorer-container animate-fade-in">
      <div className="explorer-header glass-panel">
        <div className="explorer-title">
          <TableIcon size={24} className="accent-text" />
          <div>
            <h3>Raw Data Explorer</h3>
            <p className="subtitle">Exploring {tableData.length > 0 ? 'Top 50' : '0'} records based on filters</p>
          </div>
        </div>
        
        <div className="search-wrapper">
          <Search size={18} className="search-icon" />
          <input 
            type="text" 
            placeholder="Search game, publisher, or console..." 
            className="search-input"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <section className="glass-panel table-section">
        <DataTable tableData={filteredData} />
        {filteredData.length === 0 && tableData.length > 0 && (
          <div className="no-results">
            <p>No games match your search term "{searchTerm}".</p>
          </div>
        )}
      </section>
    </div>
  );
};

export default DataExplorer;
