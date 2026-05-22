import React, { useState } from 'react';

// Formatter utility for Philippine Peso
const formatPHP = (num) => {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
  }).format(num);
};

const CATEGORIES = [
  'All Categories',
  'Snacks & Biscuits',
  'Beverages & Softdrinks',
  'Canned Goods',
  'Instant Noodles & Soups',
  'Condiments & Sauces',
  'Toiletries & Soap',
  'Household & Cleaning',
  'Cigarettes & Tobacco',
  'Rice & Eggs',
  'Others',
];

export default function InventoryTable({ products, onEditProduct, onDeleteProduct }) {
  // Filter and search state
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All Categories');

  // Filter products based on search and category inputs
  const filteredProducts = products.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory =
      categoryFilter === 'All Categories' || p.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  // Calculate stock status badge parameters
  const getStockBadge = (stock) => {
    const qty = Number(stock);
    if (qty === 0) {
      return <span className="status-badge status-outstock">Out of Stock</span>;
    } else if (qty <= 10) {
      return <span className="status-badge status-lowstock">Low Stock ({qty})</span>;
    } else {
      return <span className="status-badge status-instock">In Stock ({qty})</span>;
    }
  };

  // Expiration date formatting + expired visual warning checks
  const getExpirationDisplay = (expiryDate) => {
    if (!expiryDate) return <span style={{ color: 'var(--text-muted)' }}>N/A</span>;
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const expiry = new Date(expiryDate);
    expiry.setHours(0, 0, 0, 0);

    const dateOptions = { year: 'numeric', month: 'short', day: 'numeric' };
    const formattedDate = expiry.toLocaleDateString('en-PH', dateOptions);

    if (expiry < today) {
      return (
        <span style={{ color: 'var(--c-danger)', fontWeight: 'bold' }} title="EXPIRED!">
          ⚠️ {formattedDate} (Expired)
        </span>
      );
    }
    return <span>{formattedDate}</span>;
  };

  return (
    <div className="panel-card" style={{ flex: 1 }}>
      <h3 className="panel-title">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
        Shop Inventory Catalog
      </h3>

      {/* Filter Row: Search box and category dropdown side-by-side */}
      <div className="filter-row no-print">
        <div className="search-input-wrapper">
          <svg className="search-icon-svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          <input
            type="text"
            className="search-input"
            placeholder="Search products by name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            id="table-search-input"
          />
        </div>

        <select
          className="category-select"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          id="table-category-select"
          aria-label="Filter products by category"
        >
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {/* Inventory table rendering */}
      <div className="table-container">
        <table className="custom-table" id="inventory-table-element">
          <thead>
            <tr>
              <th>Product Name</th>
              <th>Category</th>
              <th>Capital Cost</th>
              <th>Sari Markup</th>
              <th>Selling Price</th>
              <th>Stock Status</th>
              <th>Expiration</th>
              <th className="no-print">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredProducts.length === 0 ? (
              <tr>
                <td colSpan="8" className="table-empty">
                  {products.length === 0
                    ? 'No products added yet. Use the add product form to begin!'
                    : 'No products matches your search and filter query.'}
                </td>
              </tr>
            ) : (
              filteredProducts.map((p) => (
                <tr key={p.id} data-testid={`inventory-row-${p.id}`}>
                  <td style={{ fontWeight: '600' }}>{p.name}</td>
                  <td>
                    <span style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>
                      {p.category}
                    </span>
                  </td>
                  <td className="price-col">{formatPHP(p.capitalPrice)}</td>
                  <td style={{ color: 'var(--text-secondary)' }}>{p.markupPercentage}%</td>
                  <td className="sale-price-col">{formatPHP(p.saleablePrice)}</td>
                  <td>{getStockBadge(p.stock)}</td>
                  <td>{getExpirationDisplay(p.expirationDate)}</td>
                  <td className="table-actions no-print">
                    <button
                      className="btn-icon btn-edit"
                      onClick={() => onEditProduct(p)}
                      title="Edit product"
                      data-testid={`btn-edit-${p.id}`}
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
                    </button>
                    <button
                      className="btn-icon btn-delete"
                      onClick={() => onDeleteProduct(p.id)}
                      title="Delete product"
                      data-testid={`btn-delete-${p.id}`}
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
