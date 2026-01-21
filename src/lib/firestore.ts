import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  limit,
  Timestamp 
} from 'firebase/firestore';
import { db } from './firebase';
import type { Product, Order, User, Cart } from '@/types';

// Product Operations
export const getProducts = async (featured?: boolean) => {
  const productsRef = collection(db, 'products');
  let q = query(productsRef, orderBy('createdAt', 'desc'));
  
  if (featured) {
    q = query(productsRef, where('featured', '==', true), orderBy('createdAt', 'desc'));
  }
  
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
    createdAt: doc.data().createdAt?.toDate(),
    updatedAt: doc.data().updatedAt?.toDate(),
  })) as Product[];
};

export const getProductById = async (productId: string) => {
  const productRef = doc(db, 'products', productId);
  const snapshot = await getDoc(productRef);
  
  if (!snapshot.exists()) {
    throw new Error('Product not found');
  }
  
  return {
    id: snapshot.id,
    ...snapshot.data(),
    createdAt: snapshot.data().createdAt?.toDate(),
    updatedAt: snapshot.data().updatedAt?.toDate(),
  } as Product;
};

export const getProductsByCategory = async (category: string) => {
  const productsRef = collection(db, 'products');
  const q = query(
    productsRef, 
    where('category', '==', category),
    where('inStock', '==', true),
    orderBy('createdAt', 'desc')
  );
  
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
    createdAt: doc.data().createdAt?.toDate(),
    updatedAt: doc.data().updatedAt?.toDate(),
  })) as Product[];
};

// User Operations
export const createUser = async (userId: string, userData: Partial<User>) => {
  const userRef = doc(db, 'users', userId);
  await setDoc(userRef, {
    ...userData,
    createdAt: Timestamp.now(),
  });
};

export const getUserById = async (userId: string) => {
  const userRef = doc(db, 'users', userId);
  const snapshot = await getDoc(userRef);
  
  if (!snapshot.exists()) {
    return null;
  }
  
  return {
    id: snapshot.id,
    ...snapshot.data(),
    createdAt: snapshot.data().createdAt?.toDate(),
  } as User;
};

export const updateUser = async (userId: string, userData: Partial<User>) => {
  const userRef = doc(db, 'users', userId);
  await updateDoc(userRef, userData);
};

// Cart Operations
export const getCart = async (userId: string) => {
  const cartRef = doc(db, 'carts', userId);
  const snapshot = await getDoc(cartRef);
  
  if (!snapshot.exists()) {
    return { userId, items: [], updatedAt: new Date() } as Cart;
  }
  
  return {
    ...snapshot.data(),
    updatedAt: snapshot.data().updatedAt?.toDate(),
  } as Cart;
};

export const updateCart = async (userId: string, cart: Cart) => {
  const cartRef = doc(db, 'carts', userId);
  await setDoc(cartRef, {
    ...cart,
    updatedAt: Timestamp.now(),
  });
};

// Order Operations
export const createOrder = async (orderData: Omit<Order, 'id'>) => {
  const ordersRef = collection(db, 'orders');
  const docRef = await addDoc(ordersRef, {
    ...orderData,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  });
  return docRef.id;
};

export const getOrderById = async (orderId: string) => {
  const orderRef = doc(db, 'orders', orderId);
  const snapshot = await getDoc(orderRef);
  
  if (!snapshot.exists()) {
    throw new Error('Order not found');
  }
  
  return {
    id: snapshot.id,
    ...snapshot.data(),
    createdAt: snapshot.data().createdAt?.toDate(),
    updatedAt: snapshot.data().updatedAt?.toDate(),
  } as Order;
};

export const getUserOrders = async (userId: string) => {
  const ordersRef = collection(db, 'orders');
  const q = query(
    ordersRef, 
    where('userId', '==', userId),
    orderBy('createdAt', 'desc')
  );
  
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
    createdAt: doc.data().createdAt?.toDate(),
    updatedAt: doc.data().updatedAt?.toDate(),
  })) as Order[];
};

export const updateOrderStatus = async (
  orderId: string, 
  status: Order['status'],
  trackingNumber?: string
) => {
  const orderRef = doc(db, 'orders', orderId);
  await updateDoc(orderRef, {
    status,
    ...(trackingNumber && { trackingNumber }),
    updatedAt: Timestamp.now(),
  });
};
