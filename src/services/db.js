import { db, isFirebaseConfigured } from '../firebase';
import { 
  collection, 
  getDocs, 
  setDoc, 
  doc, 
  deleteDoc 
} from 'firebase/firestore';

// ----------------------------------------------------------------------------
// LOCAL STORAGE UTILITIES (Offline fallback helper methods)
// ----------------------------------------------------------------------------
const getLocalInventory = () => {
  const data = localStorage.getItem('sari_store_inventory');
  return data ? JSON.parse(data) : null;
};

const saveLocalInventory = (products) => {
  localStorage.setItem('sari_store_inventory', JSON.stringify(products));
};

const getLocalSales = () => {
  const data = localStorage.getItem('sari_store_sales');
  return data ? JSON.parse(data) : [];
};

const saveLocalSales = (sales) => {
  localStorage.setItem('sari_store_sales', JSON.stringify(sales));
};

// ----------------------------------------------------------------------------
// UNIFIED DATABASE SERVICE LAYER
// ----------------------------------------------------------------------------
export const dbService = {
  
  /**
   * Fetch all inventory products
   * Returns: Promise<Array>
   */
  async fetchProducts() {
    if (isFirebaseConfigured) {
      try {
        console.log('Fetching products from cloud Firestore...');
        const querySnapshot = await getDocs(collection(db, 'products'));
        const productsList = [];
        querySnapshot.forEach((docSnap) => {
          productsList.push(docSnap.data());
        });
        
        // Sort descending by ID so newer products appear at the top
        return productsList.sort((a, b) => b.id - a.id);
      } catch (error) {
        console.error('Firestore fetchProducts failed. Falling back to local storage...', error);
        return getLocalInventory();
      }
    } else {
      console.log('Loading products from local browser storage...');
      return getLocalInventory();
    }
  },

  /**
   * Save or Update a single product
   * product: Object
   */
  async saveProduct(product) {
    if (isFirebaseConfigured) {
      try {
        console.log(`Saving product "${product.name}" to cloud Firestore...`);
        // We use setDoc with a stringified ID so that we overwrite it if it exists (acting as update)
        // or create a new document if it does not exist (acting as insert).
        await setDoc(doc(db, 'products', product.id.toString()), product);
      } catch (error) {
        console.error('Firestore saveProduct failed. Saving to local storage...', error);
        this.saveProductLocally(product);
      }
    } else {
      this.saveProductLocally(product);
    }
  },

  // Offline helper for saving products
  saveProductLocally(product) {
    let currentInventory = getLocalInventory() || [];
    const exists = currentInventory.find((p) => p.id === product.id);
    
    if (exists) {
      currentInventory = currentInventory.map((p) => p.id === product.id ? product : p);
    } else {
      currentInventory = [product, ...currentInventory];
    }
    saveLocalInventory(currentInventory);
  },

  /**
   * Delete a product by its ID
   * id: number
   */
  async deleteProduct(id) {
    if (isFirebaseConfigured) {
      try {
        console.log(`Deleting product ID ${id} from cloud Firestore...`);
        await deleteDoc(doc(db, 'products', id.toString()));
      } catch (error) {
        console.error('Firestore deleteDoc failed. Removing from local storage...', error);
        this.deleteProductLocally(id);
      }
    } else {
      this.deleteProductLocally(id);
    }
  },

  // Offline helper for deleting products
  deleteProductLocally(id) {
    const currentInventory = getLocalInventory() || [];
    const nextInventory = currentInventory.filter((p) => p.id !== id);
    saveLocalInventory(nextInventory);
  },

  /**
   * Fetch all sales transaction receipts
   * Returns: Promise<Array>
   */
  async fetchTransactions() {
    if (isFirebaseConfigured) {
      try {
        console.log('Fetching transactions from cloud Firestore...');
        const querySnapshot = await getDocs(collection(db, 'transactions'));
        const transactionsList = [];
        querySnapshot.forEach((docSnap) => {
          transactionsList.push(docSnap.data());
        });
        
        // Sort descending by transaction ID (which has timestamp ordering implicitly)
        return transactionsList.sort((a, b) => b.id.localeCompare(a.id));
      } catch (error) {
        console.error('Firestore fetchTransactions failed. Falling back to local storage...', error);
        return getLocalSales();
      }
    } else {
      return getLocalSales();
    }
  },

  /**
   * Save a completed sold checkout receipt log
   * transaction: Object
   */
  async saveTransaction(transaction) {
    if (isFirebaseConfigured) {
      try {
        console.log(`Saving transaction receipt "${transaction.id}" to cloud Firestore...`);
        await setDoc(doc(db, 'transactions', transaction.id), transaction);
      } catch (error) {
        console.error('Firestore saveTransaction failed. Logging locally...', error);
        this.saveTransactionLocally(transaction);
      }
    } else {
      this.saveTransactionLocally(transaction);
    }
  },

  // Offline helper for logging transactions
  saveTransactionLocally(transaction) {
    const currentSales = getLocalSales();
    const nextSales = [transaction, ...currentSales];
    saveLocalSales(nextSales);
  }
};
