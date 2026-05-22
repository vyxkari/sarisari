import React, { useState } from 'react';

// Formatter utility for Philippine Peso
const formatPHP = (num) => {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
  }).format(num);
};

export default function SalesTracker({ products, onUpdateProductStock, onSaveTransaction, toast }) {
  // Cart states
  const [cart, setCart] = useState([]);
  const [cashAmount, setCashAmount] = useState('');

  // Receipt modal states
  const [receiptOpen, setReceiptOpen] = useState(false);
  const [activeReceipt, setActiveReceipt] = useState(null);

  // Search query for picking products in shelf
  const [searchQuery, setSearchQuery] = useState('');

  // 1. Filter products for the visual shelf selector
  const availableShelfItems = products.filter((p) =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // 2. Add an item from the shelf to the cart
  const addToCart = (product) => {
    if (product.stock <= 0) {
      toast('Item is currently out of stock!', 'warning');
      return;
    }

    const existingItem = cart.find((item) => item.id === product.id);
    if (existingItem) {
      if (existingItem.qty >= product.stock) {
        toast(`Only ${product.stock} pieces are available in inventory!`, 'warning');
        return;
      }
      setCart(
        cart.map((item) =>
          item.id === product.id ? { ...item, qty: item.qty + 1 } : item
        )
      );
    } else {
      setCart([...cart, { id: product.id, name: product.name, price: product.saleablePrice, qty: 1, maxStock: product.stock }]);
    }
    toast('Added to cart.', 'success');
  };

  // 3. Update quantity in the cart
  const updateQty = (id, delta) => {
    const item = cart.find((i) => i.id === id);
    if (!item) return;

    const nextQty = item.qty + delta;
    if (nextQty <= 0) {
      setCart(cart.filter((i) => i.id !== id));
      toast('Removed item from cart.', 'info');
    } else {
      if (nextQty > item.maxStock) {
        toast(`Cannot add more. Only ${item.maxStock} pieces in stock!`, 'warning');
        return;
      }
      setCart(
        cart.map((i) => (i.id === id ? { ...i, qty: nextQty } : i))
      );
    }
  };

  // 4. Cart calculations
  const totalAmount = cart.reduce((acc, item) => acc + item.price * item.qty, 0);
  const cashNum = Number(cashAmount) || 0;
  const changeValue = cashNum - totalAmount;

  // 5. Checkout trigger
  const handleCheckout = (e) => {
    e.preventDefault();

    if (cart.length === 0) {
      toast('Your cart is empty!', 'warning');
      return;
    }

    if (cashNum < totalAmount) {
      toast('Insufficient cash payment!', 'warning');
      return;
    }

    // A. Deduct stock from the global inventory state!
    cart.forEach((item) => {
      const originalProduct = products.find((p) => p.id === item.id);
      if (originalProduct) {
        const nextStock = originalProduct.stock - item.qty;
        onUpdateProductStock(item.id, nextStock);
      }
    });

    // B. Assemble a complete receipt log payload
    const receiptPayload = {
      id: `TX-${Date.now().toString().slice(-6)}`,
      timestamp: new Date().toLocaleString('en-PH'),
      items: cart.map((i) => ({ name: i.name, price: i.price, qty: i.qty })),
      total: totalAmount,
      cash: cashNum,
      change: changeValue,
    };

    // C. Save receipt transaction to App logs
    onSaveTransaction(receiptPayload);
    setActiveReceipt(receiptPayload);
    setReceiptOpen(true);
    toast('Checkout completed successfully!', 'success');
  };

  const handleCloseReceipt = () => {
    setReceiptOpen(false);
    setActiveReceipt(null);
    setCart([]);
    setCashAmount('');
  };

  const handlePrintReceipt = () => {
    window.print();
  };

  return (
    <div className="sales-layout" id="sales-tab-panel">
      {/* LEFT COLUMN: Visual Product Shelf */}
      <div className="panel-card" style={{ minHeight: '400px' }}>
        <h3 className="panel-title">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" /><path d="M3 6h18" /><path d="M16 10a4 4 0 0 1-8 0" /></svg>
          Sari-Sari Store Shelf Selector
        </h3>

        {/* Shelf search box */}
        <div className="search-input-wrapper" style={{ marginBottom: '1.25rem' }}>
          <svg className="search-icon-svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>
          <input
            type="text"
            className="search-input"
            placeholder="Search item to sell..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            id="shelf-search-input"
          />
        </div>

        {/* Shelf grid display */}
        <div className="product-picker-grid" id="shelf-picker-container">
          {availableShelfItems.length === 0 ? (
            <div className="table-empty" style={{ gridColumn: '1 / -1' }}>
              {products.length === 0
                ? 'No items available in the store. Please add products first!'
                : 'No matching shelf products found.'}
            </div>
          ) : (
            availableShelfItems.map((prod) => (
              <div
                key={prod.id}
                className={`picker-card ${prod.stock <= 0 ? 'out-of-stock' : ''}`}
                onClick={() => prod.stock > 0 && addToCart(prod)}
                data-testid={`shelf-item-${prod.id}`}
              >
                <span className="picker-category">{prod.category}</span>
                <span className="picker-name">{prod.name}</span>
                <span className="picker-price">{formatPHP(prod.saleablePrice)}</span>
                <span className="picker-stock">
                  {prod.stock <= 0 ? (
                    <span style={{ color: 'var(--c-danger)', fontWeight: 'bold' }}>OUT OF STOCK</span>
                  ) : prod.stock <= 10 ? (
                    <span style={{ color: 'var(--c-warning)' }}>Only {prod.stock} left</span>
                  ) : (
                    <span>{prod.stock} available</span>
                  )}
                </span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* RIGHT COLUMN: Active Cart Panel */}
      <div className="panel-card cart-panel">
        <h3 className="panel-title">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="8" cy="21" r="1" /><circle cx="19" cy="21" r="1" /><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" /></svg>
          Active Checkout Bill
        </h3>

        {/* Cart Item rows list */}
        <div className="cart-items" id="cart-items-container">
          {cart.length === 0 ? (
            <div className="table-empty" style={{ margin: 'auto' }}>
              Cart is currently empty.<br />Click items on the left to add.
            </div>
          ) : (
            cart.map((item) => (
              <div key={item.id} className="cart-item" data-testid={`cart-item-${item.id}`}>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span className="cart-item-title">{item.name}</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                    {formatPHP(item.price)} each
                  </span>
                </div>

                {/* Quantity Controls */}
                <div className="cart-qty-control">
                  <button
                    className="cart-qty-btn"
                    onClick={() => updateQty(item.id, -1)}
                    title="Decrease quantity"
                    data-testid={`cart-qty-dec-${item.id}`}
                  >
                    -
                  </button>
                  <span style={{ fontWeight: 'bold', minWidth: '16px', textAlign: 'center' }}>
                    {item.qty}
                  </span>
                  <button
                    className="cart-qty-btn"
                    onClick={() => updateQty(item.id, 1)}
                    title="Increase quantity"
                    data-testid={`cart-qty-inc-${item.id}`}
                  >
                    +
                  </button>
                </div>

                <span style={{ fontWeight: '700', minWidth: '60px', textAlign: 'right' }}>
                  {formatPHP(item.price * item.qty)}
                </span>
              </div>
            ))
          )}
        </div>

        {/* Bill Summaries and cash entries */}
        <form onSubmit={handleCheckout}>
          <div className="cart-checkout-math">
            <div className="math-row">
              <span>Items Total Count:</span>
              <span style={{ fontWeight: '600' }}>
                {cart.reduce((acc, i) => acc + i.qty, 0)} pieces
              </span>
            </div>

            <div className="math-row math-row-total">
              <span>Total Bill Amount:</span>
              <span id="cart-total-amount">{formatPHP(totalAmount)}</span>
            </div>

            {/* Cash paid input */}
            <div className="form-group" style={{ marginTop: '0.5rem', marginBottom: '0.5rem' }}>
              <label className="form-label" htmlFor="checkout-cash-input" style={{ fontSize: '0.8rem' }}>
                Cash Payment (₱) <span style={{ color: 'var(--c-accent)' }}>*</span>
              </label>
              <input
                type="number"
                id="checkout-cash-input"
                placeholder="0.00"
                step="0.01"
                min="0"
                value={cashAmount}
                onChange={(e) => setCashAmount(e.target.value)}
                disabled={cart.length === 0}
                required
              />
            </div>

            {/* Cash paid math checks (Change vs Short) */}
            {cashAmount && totalAmount > 0 && (
              <div style={{ fontSize: '0.9rem', display: 'flex', justifyContent: 'space-between', fontWeight: '600', padding: '0.25rem 0' }}>
                {changeValue >= 0 ? (
                  <>
                    <span style={{ color: 'var(--c-success)' }}>Return Change:</span>
                    <span style={{ color: 'var(--c-success)' }} id="checkout-change-amount">
                      {formatPHP(changeValue)}
                    </span>
                  </>
                ) : (
                  <>
                    <span style={{ color: 'var(--c-danger)' }}>Short Amount:</span>
                    <span style={{ color: 'var(--c-danger)' }}>
                      {formatPHP(Math.abs(changeValue))}
                    </span>
                  </>
                )}
              </div>
            )}
          </div>

          <button
            type="submit"
            className="btn-checkout"
            id="checkout-payment-btn"
            disabled={cart.length === 0 || cashNum < totalAmount}
          >
            Checkout & Print Receipt
          </button>
        </form>
      </div>

      {/* RENDER MODAL: Beautiful paper receipt format */}
      {receiptOpen && activeReceipt && (
        <div className="modal-overlay no-print" id="receipt-modal-overlay">
          <div className="modal-content">
            <div className="receipt-paper" id="thermal-receipt-element">
              <div className="receipt-header">
                <div className="receipt-title">NAISAIAH'S STORE</div>
                <div style={{ fontSize: '0.75rem', marginTop: '0.25rem' }}>Sari-Sari Store</div>
                <div style={{ fontSize: '0.7rem' }}>Brgy. Santo Nino, Tugbok District, Davao City</div>
              </div>

              <div className="receipt-details">
                <div>Receipt: {activeReceipt.id}</div>
                <div>Date: {activeReceipt.timestamp}</div>
              </div>

              <div className="receipt-grid receipt-grid-header">
                <span>Item</span>
                <span style={{ textAlign: 'center' }}>Qty</span>
                <span style={{ textAlign: 'right' }}>Price</span>
              </div>

              <div className="receipt-grid">
                {activeReceipt.items.map((item, idx) => (
                  <React.Fragment key={idx}>
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {item.name}
                    </span>
                    <span style={{ textAlign: 'center' }}>x{item.qty}</span>
                    <span style={{ textAlign: 'right' }}>{formatPHP(item.price * item.qty)}</span>
                  </React.Fragment>
                ))}
              </div>

              <div className="receipt-grid-total">
                <span>TOTAL DUE:</span>
                <span>{formatPHP(activeReceipt.total)}</span>
              </div>

              <div style={{ fontSize: '0.8rem', display: 'flex', justifyContent: 'space-between', marginTop: '0.25rem' }}>
                <span>CASH PAID:</span>
                <span>{formatPHP(activeReceipt.cash)}</span>
              </div>

              <div style={{ fontSize: '0.8rem', display: 'flex', justifyContent: 'space-between' }}>
                <span>CHANGE:</span>
                <span>{formatPHP(activeReceipt.change)}</span>
              </div>

              <div className="receipt-footer">
                <div>Maraming Salamat po!</div>
                <div>Please come again!</div>
              </div>
            </div>

            {/* Modal receipt action buttons */}
            <div className="modal-actions">
              <button className="btn-print" onClick={handlePrintReceipt} id="btn-print-receipt">
                Print Slip
              </button>
              <button className="btn-close-modal" onClick={handleCloseReceipt} id="btn-close-receipt">
                New Sale
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PRINT-ONLY CSS CONTAINER (Used for actual physical print routing) */}
      {activeReceipt && (
        <div className="print-only">
          <div style={{ textAlign: 'center', marginBottom: '1.5rem', fontFamily: 'monospace' }}>
            <h2>ALING NENA'S STORE</h2>
            <p>Sari-Sari Store & Grocery</p>
            <p>Brgy. San Jose, Manila City</p>
            <p>----------------------------------------</p>
          </div>
          <div style={{ marginBottom: '1rem', fontFamily: 'monospace' }}>
            <p>Receipt ID: {activeReceipt.id}</p>
            <p>Date: {activeReceipt.timestamp}</p>
            <p>----------------------------------------</p>
          </div>
          <table style={{ width: '100%', fontFamily: 'monospace', borderCollapse: 'collapse', marginBottom: '1.5rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px dashed black' }}>
                <th style={{ textAlign: 'left' }}>Item</th>
                <th style={{ textAlign: 'center' }}>Qty</th>
                <th style={{ textAlign: 'right' }}>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {activeReceipt.items.map((item, idx) => (
                <tr key={idx}>
                  <td>{item.name}</td>
                  <td style={{ textAlign: 'center' }}>x{item.qty}</td>
                  <td style={{ textAlign: 'right' }}>{formatPHP(item.price * item.qty)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div style={{ fontFamily: 'monospace', textAlign: 'right', fontSize: '1.1rem', fontWeight: 'bold' }}>
            <p>TOTAL DUE: {formatPHP(activeReceipt.total)}</p>
            <p>CASH PAID: {formatPHP(activeReceipt.cash)}</p>
            <p>CHANGE RETURNED: {formatPHP(activeReceipt.change)}</p>
          </div>
          <div style={{ textAlign: 'center', marginTop: '2.5rem', fontFamily: 'monospace' }}>
            <p>----------------------------------------</p>
            <p>Maraming Salamat po!</p>
            <p>Please come again!</p>
          </div>
        </div>
      )}
    </div>
  );
}
