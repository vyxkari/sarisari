import React, { useState, useEffect } from 'react';
import './App.css';

import DashboardSummary from './components/DashboardSummary.jsx';
import ProductForm from './components/ProductForm.jsx';
import InventoryTable from './components/InventoryTable.jsx';
import SalesTracker from './components/SalesTracker.jsx';

// Database services
import { dbService } from './services/db.js';
import { isFirebaseConfigured } from './firebase.js';

// ----------------------------------------
// Currency Formatter
// ----------------------------------------
const formatPHP = (num = 0) => {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
  }).format(Number(num));
};

export default function App() {
  // ----------------------------------------
  // Core States
  // ----------------------------------------
  const [products, setProducts] = useState([]);
  const [transactions, setTransactions] = useState([]);

  const [activeTab, setActiveTab] = useState('inventory');
  const [editingProduct, setEditingProduct] = useState(null);

  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const [selectedReceipt, setSelectedReceipt] = useState(null);
  const [toasts, setToasts] = useState([]);

  // ----------------------------------------
  // Initial Load
  // ----------------------------------------
  useEffect(() => {
    const fetchInitialData = async () => {
      setIsLoading(true);

      try {
        // Fetch products
        const fetchedProducts = await dbService.fetchProducts();
        setProducts(fetchedProducts || []);

        // Fetch transactions
        const fetchedTransactions =
          await dbService.fetchTransactions();

        setTransactions(fetchedTransactions || []);
      } catch (error) {
        console.error('Database connection failed', error);

        toast(
          'Database synchronization failed!',
          'danger'
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchInitialData();

    // Load saved theme
    const savedTheme =
      localStorage.getItem('sari_store_dark');

    if (savedTheme === 'true') {
      setIsDarkMode(true);
    }
  }, []);

  // ----------------------------------------
  // Theme Sync
  // ----------------------------------------
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add(
        'dark-mode'
      );

      localStorage.setItem(
        'sari_store_dark',
        'true'
      );
    } else {
      document.documentElement.classList.remove(
        'dark-mode'
      );

      localStorage.setItem(
        'sari_store_dark',
        'false'
      );
    }
  }, [isDarkMode]);

  // ----------------------------------------
  // Toast Helper
  // ----------------------------------------
  const toast = (
    message,
    type = 'success'
  ) => {
    const id = Date.now();

    setToasts((prev) => [
      ...prev,
      { id, message, type },
    ]);

    setTimeout(() => {
      setToasts((prev) =>
        prev.filter((t) => t.id !== id)
      );
    }, 3500);
  };

  // ----------------------------------------
  // Product Save
  // ----------------------------------------
  const handleSaveProduct = async (
    productPayload
  ) => {
    setIsLoading(true);

    try {
      const exists = products.find(
        (p) => p.id === productPayload.id
      );

      await dbService.saveProduct(productPayload);

      if (exists) {
        setProducts((prev) =>
          prev.map((p) =>
            p.id === productPayload.id
              ? productPayload
              : p
          )
        );

        toast(
          'Product updated successfully!',
          'success'
        );

        setEditingProduct(null);
      } else {
        setProducts((prev) => [
          productPayload,
          ...prev,
        ]);

        toast(
          'New product added to inventory!',
          'success'
        );
      }
    } catch (error) {
      console.error(error);

      toast(
        'Failed to save to database!',
        'danger'
      );
    } finally {
      setIsLoading(false);
    }
  };

  // ----------------------------------------
  // Delete Product
  // ----------------------------------------
  const handleDeleteProduct = async (
    id
  ) => {
    const product = products.find(
      (p) => p.id === id
    );

    if (!product) return;

    const confirmDelete = window.confirm(
      `Are you sure you want to delete "${product.name}"?`
    );

    if (!confirmDelete) return;

    setIsLoading(true);

    try {
      await dbService.deleteProduct(id);

      setProducts((prev) =>
        prev.filter((p) => p.id !== id)
      );

      toast(
        'Product deleted from catalog.',
        'info'
      );

      if (
        editingProduct &&
        editingProduct.id === id
      ) {
        setEditingProduct(null);
      }
    } catch (error) {
      console.error(error);

      toast(
        'Failed to delete from database!',
        'danger'
      );
    } finally {
      setIsLoading(false);
    }
  };

  // ----------------------------------------
  // Update Product Stock
  // ----------------------------------------
  const handleUpdateProductStock = async (
    id,
    nextStock
  ) => {
    try {
      const targetProduct = products.find(
        (p) => p.id === id
      );

      if (!targetProduct) return;

      const updatedProduct = {
        ...targetProduct,
        stock: nextStock,
      };

      await dbService.saveProduct(updatedProduct);

      setProducts((prev) =>
        prev.map((p) =>
          p.id === id
            ? updatedProduct
            : p
        )
      );
    } catch (error) {
      console.error(
        'Failed to update stock',
        error
      );
    }
  };

  // ----------------------------------------
  // Save Transaction
  // ----------------------------------------
  const handleSaveTransaction = async (
    receiptPayload
  ) => {
    try {
      await dbService.saveTransaction(
        receiptPayload
      );

      setTransactions((prev) => [
        receiptPayload,
        ...prev,
      ]);
    } catch (error) {
      console.error(
        'Failed to save transaction',
        error
      );

      toast(
        'Failed to sync transaction!',
        'warning'
      );
    }
  };

  // ----------------------------------------
  // Toggle Theme
  // ----------------------------------------
  const handleToggleTheme = () => {
    setIsDarkMode((prev) => !prev);

    toast(
      !isDarkMode
        ? 'Switched to Midnight Forest Mode.'
        : 'Switched to Leaf Green Day Mode.',
      'info'
    );
  };

  // ----------------------------------------
  // Revenue Calculation
  // ----------------------------------------
  const totalDailyRevenue =
    transactions.reduce(
      (acc, tx) => acc + (tx.total || 0),
      0
    );

  // ----------------------------------------
  // Gross Income Calculation
  // ----------------------------------------
  const totalGrossIncome =
    transactions.reduce((acc, tx) => {
      const transactionProfit =
        tx.items?.reduce(
          (itemAcc, item) => {
            const profitPerItem =
              (item.price || 0) -
              (item.capitalPrice || 0);

            return (
              itemAcc +
              profitPerItem * item.qty
            );
          },
          0
        ) || 0;

      return acc + transactionProfit;
    }, 0);

  return (
    <div className="app-wrapper">
      {/* HEADER */}
      <header className="app-header no-print">
        <div className="brand-section">
          <div className="brand-icon">
            🏪
          </div>

          <div className="brand-titles">
            <h1 className="brand-title">
              Naisaih's Sari-Sari Store
            </h1>

            <span className="brand-subtitle">
              Sari-Sari Store Sales &
              Inventory System
            </span>
          </div>
        </div>

        {/* Database Status */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
          }}
        >
          {isFirebaseConfigured ? (
            <span
              className="status-badge status-instock"
              style={{
                textTransform: 'none',
                border:
                  '1px solid rgba(16, 185, 129, 0.4)',
              }}
            >
              ● Cloud Firestore Connected
            </span>
          ) : (
            <span
              className="status-badge status-lowstock"
              style={{
                textTransform: 'none',
                border:
                  '1px solid rgba(245, 158, 11, 0.4)',
              }}
            >
              ● Offline Mode (LocalStorage)
            </span>
          )}
        </div>

        {/* Actions */}
        <div className="header-actions">
          <nav
            className="nav-tabs"
            aria-label="Main Navigation"
          >
            <button
              className={`nav-tab ${activeTab === 'inventory'
                  ? 'active'
                  : ''
                }`}
              onClick={() =>
                setActiveTab('inventory')
              }
            >
              Inventory Management
            </button>

            <button
              className={`nav-tab ${activeTab === 'sales'
                  ? 'active'
                  : ''
                }`}
              onClick={() =>
                setActiveTab('sales')
              }
            >
              Daily Sales Tracker
            </button>

            <button
              className={`nav-tab ${activeTab === 'history'
                  ? 'active'
                  : ''
                }`}
              onClick={() =>
                setActiveTab('history')
              }
            >
              Sales Receipt Log
            </button>
          </nav>

          <button
            className="theme-toggle-btn"
            onClick={handleToggleTheme}
            title="Toggle Theme"
          >
            {isDarkMode ? '☀️' : '🌙'}
          </button>
        </div>
      </header>

      {/* MAIN */}
      <main className="container">
        <div className="no-print">
          <DashboardSummary
            products={products}
          />
        </div>

        {/* LOADING */}
        {isLoading ? (
          <div
            className="panel-card flex-center"
            style={{
              minHeight: '300px',
              flexDirection: 'column',
              gap: '1rem',
            }}
          >
            <div
              style={{
                width: '40px',
                height: '40px',
                border:
                  '4px solid var(--border-medium)',
                borderTop:
                  '4px solid var(--c-primary)',
                borderRadius: '50%',
                animation:
                  'spin 0.8s linear infinite',
              }}
            />

            <div
              style={{
                fontWeight: '600',
              }}
            >
              Synchronizing with Database...
            </div>
          </div>
        ) : (
          <>
            {/* INVENTORY */}
            {activeTab ===
              'inventory' && (
                <div className="workspace-layout">
                  <div className="no-print">
                    <ProductForm
                      onSaveProduct={
                        handleSaveProduct
                      }
                      editingProduct={
                        editingProduct
                      }
                      onCancelEdit={() =>
                        setEditingProduct(null)
                      }
                      toast={toast}
                    />
                  </div>

                  <InventoryTable
                    products={products}
                    onEditProduct={(p) => {
                      setEditingProduct(p);

                      window.scrollTo({
                        top: 0,
                        behavior: 'smooth',
                      });
                    }}
                    onDeleteProduct={
                      handleDeleteProduct
                    }
                  />
                </div>
              )}

            {/* SALES */}
            {activeTab === 'sales' && (
              <SalesTracker
                products={products}
                onUpdateProductStock={
                  handleUpdateProductStock
                }
                onSaveTransaction={
                  handleSaveTransaction
                }
                toast={toast}
              />
            )}

            {/* HISTORY */}
            {activeTab ===
              'history' && (
                <div className="panel-card no-print">
                  <h3
                    className="panel-title"
                    style={{
                      justifyContent:
                        'space-between',
                      display: 'flex',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '0.5rem',
                    }}
                  >
                    <span>
                      🧾 Sold Receipts &
                      Revenue Logs
                    </span>

                    <div
                      style={{
                        display: 'flex',
                        gap: '0.5rem',
                        flexWrap: 'wrap',
                      }}
                    >
                      <span className="badge badge-success">
                        Revenue:{' '}
                        {formatPHP(
                          totalDailyRevenue
                        )}
                      </span>

                      <span className="badge badge-warning">
                        Gross Income:{' '}
                        {formatPHP(
                          totalGrossIncome
                        )}
                      </span>
                    </div>
                  </h3>

                  {transactions.length ===
                    0 ? (
                    <div className="table-empty">
                      No checkout
                      transactions
                      processed yet.
                    </div>
                  ) : (
                    <div className="history-list">
                      {transactions.map(
                        (tx) => {
                          const receiptProfit =
                            tx.items?.reduce(
                              (
                                acc,
                                item
                              ) => {
                                return (
                                  acc +
                                  (((item.price ||
                                    0) -
                                    (item.capitalPrice ||
                                      0)) *
                                    item.qty)
                                );
                              },
                              0
                            ) || 0;

                          return (
                            <div
                              key={tx.id}
                              className="history-card"
                            >
                              <div className="history-info">
                                <div className="history-id">
                                  {tx.id}
                                </div>

                                <div className="history-date">
                                  Processed:{' '}
                                  {
                                    tx.timestamp
                                  }
                                </div>

                                <div
                                  style={{
                                    fontSize:
                                      '0.85rem',
                                    color:
                                      'var(--text-secondary)',
                                    marginTop:
                                      '0.25rem',
                                  }}
                                >
                                  Items:{' '}
                                  {tx.items
                                    ?.map(
                                      (
                                        i
                                      ) =>
                                        `${i.name} (x${i.qty})`
                                    )
                                    .join(
                                      ', '
                                    )}
                                </div>

                                <div
                                  style={{
                                    marginTop:
                                      '0.4rem',
                                    color:
                                      'var(--c-success)',
                                    fontWeight:
                                      '600',
                                  }}
                                >
                                  Profit:{' '}
                                  {formatPHP(
                                    receiptProfit
                                  )}
                                </div>
                              </div>

                              <div
                                style={{
                                  display:
                                    'flex',
                                  alignItems:
                                    'center',
                                  gap: '1rem',
                                }}
                              >
                                <div className="history-total">
                                  {formatPHP(
                                    tx.total
                                  )}
                                </div>

                                <button
                                  className="btn-primary"
                                  style={{
                                    padding:
                                      '0.4rem 0.8rem',
                                    width:
                                      'auto',
                                    fontSize:
                                      '0.8rem',
                                  }}
                                  onClick={() =>
                                    setSelectedReceipt(
                                      tx
                                    )
                                  }
                                >
                                  View Receipt
                                </button>
                              </div>
                            </div>
                          );
                        }
                      )}
                    </div>
                  )}
                </div>
              )}
          </>
        )}
      </main>

      {/* RECEIPT MODAL */}
      {selectedReceipt && (
        <div className="modal-overlay no-print">
          <div className="modal-content">
            <div
              className="receipt-paper"
              style={{
                transform: 'none',
              }}
            >
              <div className="receipt-header">
                <div className="receipt-title">
                  NAISAIH'S SARI-SARI
                  STORE
                </div>

                <div
                  style={{
                    fontSize: '0.75rem',
                    marginTop:
                      '0.25rem',
                  }}
                >
                  Sari-Sari Store &
                  Grocery
                </div>

                <div
                  style={{
                    fontSize: '0.7rem',
                  }}
                >
                  Brgy. Santo Nino,
                  Tugbok District,
                  Davao City
                </div>
              </div>

              <div className="receipt-details">
                <div>
                  Receipt:{' '}
                  {selectedReceipt.id}
                </div>

                <div>
                  Date:{' '}
                  {
                    selectedReceipt.timestamp
                  }
                </div>
              </div>

              <div className="receipt-grid receipt-grid-header">
                <span>Item</span>
                <span
                  style={{
                    textAlign: 'center',
                  }}
                >
                  Qty
                </span>
                <span
                  style={{
                    textAlign: 'right',
                  }}
                >
                  Price
                </span>
              </div>

              <div className="receipt-grid">
                {selectedReceipt.items?.map(
                  (item, idx) => (
                    <React.Fragment
                      key={`${item.name}-${idx}`}
                    >
                      <span>
                        {item.name}
                      </span>

                      <span
                        style={{
                          textAlign:
                            'center',
                        }}
                      >
                        x{item.qty}
                      </span>

                      <span
                        style={{
                          textAlign:
                            'right',
                        }}
                      >
                        {formatPHP(
                          item.price *
                          item.qty
                        )}
                      </span>
                    </React.Fragment>
                  )
                )}
              </div>

              <div className="receipt-grid-total">
                <span>TOTAL DUE:</span>

                <span>
                  {formatPHP(
                    selectedReceipt.total
                  )}
                </span>
              </div>

              <div
                style={{
                  fontSize: '0.8rem',
                  display: 'flex',
                  justifyContent:
                    'space-between',
                  marginTop: '0.25rem',
                }}
              >
                <span>CASH PAID:</span>

                <span>
                  {formatPHP(
                    selectedReceipt.cash
                  )}
                </span>
              </div>

              <div
                style={{
                  fontSize: '0.8rem',
                  display: 'flex',
                  justifyContent:
                    'space-between',
                }}
              >
                <span>CHANGE:</span>

                <span>
                  {formatPHP(
                    selectedReceipt.change
                  )}
                </span>
              </div>

              <div className="receipt-footer">
                <div>
                  DUPLICATE
                  TRANSACTION SLIP
                </div>

                <div>
                  Maraming Salamat
                  po!
                </div>
              </div>
            </div>

            <div className="modal-actions">
              <button
                className="btn-print"
                onClick={() =>
                  window.print()
                }
              >
                Print Slip
              </button>

              <button
                className="btn-close-modal"
                onClick={() =>
                  setSelectedReceipt(null)
                }
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TOASTS */}
      <div className="toast-container no-print">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`toast toast-${t.type}`}
          >
            {t.type === 'success'
              ? '✓'
              : 'ℹ'}{' '}
            {t.message}
          </div>
        ))}
      </div>

      {/* FOOTER */}
      <footer className="app-footer no-print">
        <div>
          Naisaih's Sari-Sari Store
        </div>
      </footer>
    </div>
  );
}