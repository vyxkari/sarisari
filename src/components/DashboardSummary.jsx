import React from 'react';

// Formatter utility for Philippine Peso currency formatting
const formatPHP = (num) => {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
  }).format(num);
};

export default function DashboardSummary({ products }) {
  // 1. Total unique products
  const totalProducts = products.length;

  // 2. Total stock count (sum of all quantities)
  const totalStock = products.reduce((acc, p) => acc + (Number(p.stock) || 0), 0);

  // 3. Total wholesale value (capital price * stock)
  const totalCapitalValue = products.reduce((acc, p) => acc + (Number(p.capitalPrice) * (Number(p.stock) || 0)), 0);

  // 4. Total retail value (saleable price * stock)
  const totalSaleableValue = products.reduce((acc, p) => acc + (Number(p.saleablePrice) * (Number(p.stock) || 0)), 0);

  // 5. Low Stock items list (threshold: stock <= 10, but > 0)
  const lowStockItems = products.filter((p) => Number(p.stock) <= 10 && Number(p.stock) > 0);

  // 6. Out of Stock items list
  const outOfStockItems = products.filter((p) => Number(p.stock) === 0);

  return (
    <div style={{ marginBottom: '2rem' }}>
      {/* 3-Column Modern Summary Dashboard */}
      <div className="dashboard-grid">
        {/* Card 1: Unique Items & Total Stocks */}
        <div className="summary-card">
          <div className="summary-icon-wrapper icon-blue">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/></svg>
          </div>
          <div className="summary-info">
            <div className="summary-value" id="dashboard-total-products">{totalProducts}</div>
            <div className="summary-label">Total Unique Products</div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
              ({totalStock} total item items in stock)
            </span>
          </div>
        </div>

        {/* Card 2: Combined Wholesale Capital & Potential Retail Profit */}
        <div className="summary-card">
          <div className="summary-icon-wrapper icon-green">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>
          </div>
          <div className="summary-info">
            <div className="summary-value" id="dashboard-capital-value">{formatPHP(totalCapitalValue)}</div>
            <div className="summary-label">Wholesale Capital Value</div>
            <span style={{ fontSize: '0.75rem', color: 'var(--c-accent)', fontWeight: '600', marginTop: '0.15rem' }}>
              Gross Sales potential: {formatPHP(totalSaleableValue)}
            </span>
          </div>
        </div>

        {/* Card 3: Stock Status Indicators */}
        <div className="summary-card">
          <div className="summary-icon-wrapper icon-orange">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
          </div>
          <div className="summary-info">
            <div className="summary-value" id="dashboard-low-stock-count" style={{ color: lowStockItems.length + outOfStockItems.length > 0 ? 'var(--c-accent)' : 'inherit' }}>
              {lowStockItems.length + outOfStockItems.length}
            </div>
            <div className="summary-label">Stock Status Alerts</div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
              {outOfStockItems.length} out of stock | {lowStockItems.length} low stock
            </span>
          </div>
        </div>
      </div>

      {/* Dynamic Warning Alert banner for Low/Out stock products */}
      {(lowStockItems.length > 0 || outOfStockItems.length > 0) && (
        <div className="low-stock-panel">
          <div className="low-stock-icon">⚠️</div>
          <div className="low-stock-details">
            <div className="low-stock-title">Critical Inventory Restock Alerts:</div>
            <ul className="low-stock-list">
              {outOfStockItems.map((item) => (
                <li key={item.id} style={{ fontWeight: 'bold', color: 'var(--c-danger)' }}>
                  {item.name} - OUT OF STOCK! Please order immediately.
                </li>
              ))}
              {lowStockItems.map((item) => (
                <li key={item.id}>
                  {item.name} - Low stock remaining: <span style={{ fontWeight: 'bold' }}>{item.stock} left</span> ({item.category})
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
