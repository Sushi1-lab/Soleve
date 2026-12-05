import {
  collection,
  doc,
  runTransaction,
  serverTimestamp,
  onSnapshot,
  query,
  orderBy,
  limit,
} from "firebase/firestore";

import { db, auth } from "../firebase";

const SIZES = ["S", "M", "L"];

export async function adjustInventory({
  productId,
  size,
  type,
  quantity,
  reason,
}) {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("Authentication required.");
  }

  if (!SIZES.includes(size)) {
    throw new Error("Invalid product size.");
  }

  if (!["add", "remove", "set"].includes(type)) {
    throw new Error("Invalid adjustment type.");
  }

  const amount = Number(quantity);

  if (
    quantity === "" ||
    !Number.isSafeInteger(amount) ||
    amount < 0 ||
    (type !== "set" && amount === 0)
  ) {
    throw new Error("Enter a valid quantity.");
  }

  if (!reason?.trim()) {
    throw new Error("Please provide a reason.");
  }

  const productRef = doc(
    db,
    "products",
    productId
  );

  const logRef = doc(
    collection(db, "inventoryLogs")
  );

  return runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(productRef);

    if (!snapshot.exists()) {
      throw new Error("Product not found.");
    }

    const product = snapshot.data();

    const previousStock = Number(
      product.stock?.[size] ?? 0
    );

    if (
      !Number.isSafeInteger(previousStock) ||
      previousStock < 0
    ) {
      throw new Error("Invalid existing inventory.");
    }

    let newStock = previousStock;

    if (type === "add") {
      newStock = previousStock + amount;
    }

    if (type === "remove") {
      newStock = previousStock - amount;
    }

    if (type === "set") {
      newStock = amount;
    }

    if (
      !Number.isSafeInteger(newStock) ||
      newStock < 0
    ) {
      throw new Error(
        "Adjustment exceeds available stock or valid quantity."
      );
    }

    if (newStock === previousStock) {
      throw new Error("No inventory change detected.");
    }

    transaction.update(productRef, {
      [`stock.${size}`]: newStock,
      updatedAt: serverTimestamp(),
    });

    transaction.set(logRef, {
      productId,
      productName: product.name || "Unnamed Product",
      size,
      type,
      quantity: amount,
      previousStock,
      newStock,
      change: newStock - previousStock,
      reason: reason.trim(),
      adminId: user.uid,
      adminEmail: user.email || "",
      createdAt: serverTimestamp(),
    });

    return {
      previousStock,
      newStock,
    };
  });
}

export function subscribeToInventoryLogs(
  callback,
  onError
) {
  const logsQuery = query(
    collection(db, "inventoryLogs"),
    orderBy("createdAt", "desc"),
    limit(100)
  );

  return onSnapshot(
    logsQuery,
    (snapshot) => {
      callback(
        snapshot.docs.map((item) => ({
          ...item.data(),
          id: item.id,
        }))
      );
    },
    onError
  );
}