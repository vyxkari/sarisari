import React, { useState, useEffect } from 'react';

// Formatter utility for Philippine Peso
const formatPHP = (num) => {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
  }).format(num);
};

const CATEGORIES = [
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

export default function ProductForm({ onSaveProduct, editingProduct, onCancelEdit, toast }) {
  // Form field states
  const [name, setName] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [capitalPrice, setCapitalPrice] = useState('');
  const [stock, setStock] = useState('');
  const [expirationDate, setExpirationDate] = useState('');

  // When editingProduct changes, populate form fields (or clear if null)
  useEffect(() => {
    if (editingProduct) {
      setName(editingProduct.name || '');
      setCategory(editingProduct.category || CATEGORIES[0]);
      setCapitalPrice(editingProduct.capitalPrice || '');
      setStock(editingProduct.stock || '');
      setExpirationDate(editingProduct.expirationDate || '');
    } else {
      clearForm();
    }
  }, [editingProduct]);

  const clearForm = () => {
    setName('');
    setCategory(CATEGORIES[0]);
    setCapitalPrice('');
    setStock('');
    setExpirationDate('');
  };

  // Real-time automatic markup calculations (20% rate)
  const capitalNum = Number(capitalPrice) || 0;
  const markupValue = capitalNum * 0.20;
  const computedSaleablePrice = capitalNum + markupValue;

  const handleSubmit = (e) => {
    e.preventDefault();

    // 1. Basic validation
    const trimmedName = name.trim();
    if (!trimmedName) {
      toast('Product Name is required!', 'warning');
      return;
    }

    if (!capitalPrice || Number(capitalPrice) < 0) {
      toast('Please enter a valid, positive Capital Price!', 'warning');
      return;
    }

    if (!stock || Number(stock) < 0 || !Number.isInteger(Number(stock))) {
      toast('Please enter a valid, positive stock integer!', 'warning');
      return;
    }

    // 2. Assemble product payload
    const productPayload = {
      id: editingProduct ? editingProduct.id : Date.now(), // Preserve ID if editing
      name: trimmedName,
      category,
      capitalPrice: Number(capitalPrice),
      markupPercentage: 20,
      saleablePrice: computedSaleablePrice,
      stock: Number(stock),
      expirationDate: expirationDate || null,
    };

    // 3. Save trigger
    onSaveProduct(productPayload);
    clearForm();
  };

  return (
    <div className="panel-card" style={{ height: 'fit-content' }}>
      <h3 className="panel-title" id="form-panel-heading">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M5 12h14"/></svg>
        {editingProduct ? 'Edit Product Details' : 'Add New Product'}
      </h3>

      <form onSubmit={handleSubmit} id="product-entry-form">
        {/* Name input */}
        <div className="form-group">
          <label className="form-label" htmlFor="product-name">
            Product Name <span style={{ color: 'var(--c-accent)' }}>*</span>
          </label>
          <input
            type="text"
            id="product-name"
            placeholder="e.g. Coca-Cola 1.5L, Lucky Me, etc."
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            autoComplete="off"
          />
        </div>

        {/* Category input */}
        <div className="form-group">
          <label className="form-label" htmlFor="product-category">Category</label>
          <select
            id="product-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Capital Price input */}
        <div className="form-group">
          <label className="form-label" htmlFor="product-capital">
            Capital Price (₱) <span style={{ color: 'var(--c-accent)' }}>*</span>
          </label>
          <input
            type="number"
            id="product-capital"
            placeholder="0.00"
            step="0.01"
            min="0"
            value={capitalPrice}
            onChange={(e) => setCapitalPrice(e.target.value)}
            required
          />
          <span className="form-hint">Cost paid to wholesale supplier</span>
        </div>

        {/* Real-time calculated markup display (20% default markup) */}
        {capitalPrice && Number(capitalPrice) > 0 && (
          <div className="markup-helper-box" id="price-markup-helper">
            <div className="markup-calc-line">
              <span>Capital Price:</span>
              <span>{formatPHP(capitalNum)}</span>
            </div>
            <div className="markup-calc-line">
              <span>Sari Markup (20%):</span>
              <span>+ {formatPHP(markupValue)}</span>
            </div>
            <div className="markup-calc-line" style={{ borderTop: '1px solid rgba(46, 125, 50, 0.25)', paddingTop: '0.4rem', marginTop: '0.2rem' }}>
              <span style={{ fontWeight: 'bold' }}>Saleable Price:</span>
              <span className="markup-calc-total" id="helper-computed-price">
                {formatPHP(computedSaleablePrice)}
              </span>
            </div>
          </div>
        )}

        {/* Quantity Stock input */}
        <div className="form-group">
          <label className="form-label" htmlFor="product-stock">
            Stock / Quantity <span style={{ color: 'var(--c-accent)' }}>*</span>
          </label>
          <input
            type="number"
            id="product-stock"
            placeholder="0"
            min="0"
            step="1"
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            required
          />
          <span className="form-hint">Number of pieces in shop inventory</span>
        </div>

        {/* Expiration date input */}
        <div className="form-group">
          <label className="form-label" htmlFor="product-expiry">
            Expiration Date <span style={{ fontSize: '0.75rem', fontWeight: '400', color: 'var(--text-muted)' }}>(Optional)</span>
          </label>
          <input
            type="date"
            id="product-expiry"
            value={expirationDate}
            onChange={(e) => setExpirationDate(e.target.value)}
          />
        </div>

        {/* Action button submits */}
        <button type="submit" className="btn-primary" id="btn-save-product">
          {editingProduct ? 'Update Product' : 'Add to Inventory'}
        </button>

        {editingProduct && (
          <button
            type="button"
            className="btn-secondary"
            onClick={onCancelEdit}
            id="btn-cancel-edit"
          >
            Cancel Edit
          </button>
        )}
      </form>
    </div>
  );
}
