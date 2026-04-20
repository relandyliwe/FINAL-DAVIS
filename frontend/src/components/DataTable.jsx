import React from 'react';

const DataTable = ({ tableData }) => {
  if (!tableData || tableData.length === 0) {
    return <p style={{ color: 'var(--text-muted)' }}>No data available for the selected filters.</p>;
  }

  return (
    <div className="data-table-wrapper">
      <table className="data-table">
        <thead>
          <tr>
            <th>Game Name</th>
            <th>Console</th>
            <th>Publisher</th>
            <th>Total Sales</th>
            <th>Release Year</th>
            <th>Rating</th>
          </tr>
        </thead>
        <tbody>
          {tableData.map((row, index) => (
            <tr key={index}>
              <td>{row.name}</td>
              <td>{row.console}</td>
              <td>{row.publisher}</td>
              <td>{row.totalSales.toLocaleString()}</td>
              <td>{row.releaseDate ? row.releaseDate.substring(0, 4) : 'N/A'}</td>
              <td>{row.rating || 'N/A'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default DataTable;
