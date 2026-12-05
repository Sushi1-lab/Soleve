import {
  collection,
  doc,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "../firebase";

const productsRef = collection(db, "products");

// Real-time product monitoring
export function subscribeToAdminProducts(
  callback,
  onError
) {
  return onSnapshot(
    productsRef,
    (snapshot) => {
      const products = snapshot.docs.map((item) => ({
        ...item.data(),
        id: item.id,
      }));

      callback(products);
    },
    onError
  );
}

// Add a new product
export async function createProduct(product) {
  return addDoc(productsRef, {
    ...product,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

// Update an existing product
export async function updateProduct(productId, data) {
  const productRef = doc(db, "products", productId);

  return updateDoc(productRef, {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

// Delete a product
export async function deleteProduct(productId) {
  return deleteDoc(doc(db, "products", productId));
}

// Activate or deactivate a product
export async function toggleProductStatus(
  productId,
  active
) {
  return updateProduct(productId, {
    active,
  });
}

// Update product inventory
export async function updateProductStock(
  productId,
  stock
) {
  const sizes = ["S", "M", "L"];

  const validatedStock = {};

  for (const size of sizes) {
    const quantity = Number(stock[size]);

    if (
      !Number.isInteger(quantity) ||
      quantity < 0
    ) {
      throw new Error(
        `Invalid stock quantity for size ${size}.`
      );
    }

    validatedStock[size] = quantity;
  }

  return updateProduct(productId, {
    stock: validatedStock,
  });
}