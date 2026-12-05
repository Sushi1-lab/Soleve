import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  where,
  runTransaction,
  serverTimestamp,
} from "firebase/firestore";

import { db, auth } from "../firebase";

const ordersRef = collection(db, "orders");

export const SHIPPING_FEE = 80;

const SIZES = ["S", "M", "L"];

function normalizeItems(items) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error("Your shopping bag is empty.");
  }

  const grouped = new Map();

  for (const item of items) {
    const productId = item.productId;
    const size = item.size;
    const quantity = Number(item.quantity);

    if (
      typeof productId !== "string" ||
      !productId ||
      productId.includes("/") ||
      !SIZES.includes(size) ||
      !Number.isSafeInteger(quantity) ||
      quantity < 1 ||
      quantity > 100
    ) {
      throw new Error("Invalid order item.");
    }

    const key = `${productId}-${size}`;

    const previous = grouped.get(key);

    const combinedQuantity =
      (previous?.quantity || 0) + quantity;

    if (combinedQuantity > 100) {
      throw new Error("Quantity limit exceeded.");
    }

    grouped.set(key, {
      productId,
      size,
      quantity: combinedQuantity,
    });
  }

  const result = Array.from(grouped.values());

  if (result.length > 30) {
    throw new Error("Too many order items.");
  }

  return result;
}

function validateContact(form) {
  const fields = [
    "fullName",
    "email",
    "phone",
    "street",
    "barangay",
    "city",
    "province",
    "postalCode",
  ];

  for (const field of fields) {
    if (!String(form[field] || "").trim()) {
      throw new Error("Complete all required fields.");
    }
  }

  if (!/^(09\d{9}|\+639\d{9})$/.test(form.phone.trim())) {
    throw new Error("Invalid Philippine mobile number.");
  }

  if (!/^\d{4}$/.test(form.postalCode.trim())) {
    throw new Error("Invalid postal code.");
  }
}

export async function createOrder({
  orderId,
  cart,
  form,
  paymentMethod = "cod",
  deliveryMethod = "standard",
  referenceNumber = "",
  receiptImage = "",
  expectedTotal,
}) {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("Please sign in first.");
  }

  if (!["cod", "qrph"].includes(paymentMethod)) {
    throw new Error("Unsupported payment method.");
  }
  if (!["standard", "personal"].includes(deliveryMethod)) throw new Error("Invalid delivery method.");
  const shippingFee = deliveryMethod === "personal" ? 0 : SHIPPING_FEE;
  const isQR = paymentMethod === "qrph";
  const reference = String(referenceNumber).trim().toUpperCase();
  if (isQR && (!/^[A-Z0-9-]{6,64}$/.test(reference) ||
      typeof receiptImage !== "string" || receiptImage.length > 280000 ||
      !/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(receiptImage))) {
    throw new Error("A valid reference and compressed receipt are required.");
  }

  if (
    typeof orderId !== "string" ||
    !/^[A-Za-z0-9-]{10,100}$/.test(orderId)
  ) {
    throw new Error("Invalid order reference.");
  }

  validateContact(form);

  const items = normalizeItems(cart);

  const orderRef = doc(db, "orders", orderId);

  return runTransaction(db, async (transaction) => {
    const existing = await transaction.get(orderRef);

    if (existing.exists()) {
      if (existing.data().customerId !== user.uid) {
        throw new Error("Invalid order reference.");
      }

      return orderId;
    }

    const productIds = [
      ...new Set(items.map((item) => item.productId)),
    ];

    const snapshots = await Promise.all(
      productIds.map((id) =>
        transaction.get(doc(db, "products", id))
      )
    );

    const products = new Map();

    snapshots.forEach((snapshot) => {
      if (!snapshot.exists()) {
        throw new Error("A product is no longer available.");
      }

      products.set(snapshot.id, snapshot.data());
    });

    let subtotalCentavos = 0;

    const orderItems = items.map((item) => {
      const product = products.get(item.productId);

      if (!product.active) {
        throw new Error(`${product.name} is unavailable.`);
      }

      const stock = Number(product.stock?.[item.size]);

      if (
        !Number.isSafeInteger(stock) ||
        stock < item.quantity
      ) {
        throw new Error(
          `Insufficient stock for ${product.name}, size ${item.size}.`
        );
      }

      const price = Number(product.price);

      if (!Number.isFinite(price) || price <= 0) {
        throw new Error("Invalid product price.");
      }

      const priceCentavos = Math.round(price * 100);

      const lineTotalCentavos =
        priceCentavos * item.quantity;

      subtotalCentavos += lineTotalCentavos;

      return {
        productId: item.productId,
        name: product.name || "",
        image: product.image || "",
        collection: product.collection || "",
        size: item.size,
        quantity: item.quantity,
        price: priceCentavos / 100,
        lineTotal: lineTotalCentavos / 100,
      };
    });

    const subtotal = subtotalCentavos / 100;

    if (isQR && Math.round(expectedTotal * 100) !== subtotalCentavos + shippingFee * 100) {
      throw new Error("The total changed. Do not pay again; contact SOLEVE if you already paid.");
    }

    transaction.set(orderRef, {
      customerId: user.uid,
      customerName: form.fullName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),

      shippingAddress: {
        street: form.street.trim(),
        barangay: form.barangay.trim(),
        city: form.city.trim(),
        province: form.province.trim(),
        postalCode: form.postalCode.trim(),
        country: "Philippines",
        notes: String(form.notes || "").trim().slice(0, 300),
      },

      items: orderItems,

      estimatedSubtotal: subtotal,
      estimatedShippingFee: shippingFee,
      estimatedTotal: subtotal + shippingFee,

      deliveryMethod,
      paymentMethod,
      paymentStatus: isQR ? "Awaiting Verification" : "Unpaid",
      orderStatus: "Pending",
      inventoryDeducted: false,

      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    if (isQR) {
      transaction.set(doc(db, "paymentReceipts", orderId), {
        orderId,
        customerId: user.uid,
        referenceNumber: reference,
        receiptImage,
        amount: subtotal + shippingFee,
        status: "Awaiting Verification",
        createdAt: serverTimestamp(),
      });
      transaction.set(doc(db, "paymentReferences", reference), {
        orderId, customerId: user.uid, createdAt: serverTimestamp(),
      });
    }
    return orderId;
  });
}

export async function getOrder(orderId) {
  const snapshot = await getDoc(
    doc(db, "orders", orderId)
  );

  if (!snapshot.exists()) {
    throw new Error("Order not found.");
  }

  return {
    ...snapshot.data(),
    id: snapshot.id,
  };
}

export function subscribeToCustomerOrders(
  customerId,
  callback,
  onError
) {
  const ordersQuery = query(
    ordersRef,
    where("customerId", "==", customerId)
  );

  return onSnapshot(
    ordersQuery,
    (snapshot) => {
      const orders = snapshot.docs.map((item) => ({
        ...item.data(),
        id: item.id,
      }));

      orders.sort(
        (a, b) =>
          (b.createdAt?.seconds || 0) -
          (a.createdAt?.seconds || 0)
      );

      callback(orders);
    },
    onError
  );
}

export function subscribeToAdminOrders(
  callback,
  onError
) {
  return onSnapshot(
    ordersRef,
    (snapshot) => {
      const orders = snapshot.docs.map((item) => ({
        ...item.data(),
        id: item.id,
      }));

      orders.sort(
        (a, b) =>
          (b.createdAt?.seconds || 0) -
          (a.createdAt?.seconds || 0)
      );

      callback(orders);
    },
    onError
  );
}

export async function confirmOrder(orderId) {
  const admin = auth.currentUser;

  if (!admin) {
    throw new Error("Authentication required.");
  }

  const orderRef = doc(db, "orders", orderId);

  return runTransaction(db, async (transaction) => {
    const orderSnapshot = await transaction.get(orderRef);

    if (!orderSnapshot.exists()) {
      throw new Error("Order not found.");
    }

    const order = orderSnapshot.data();

    if (
      order.orderStatus !== "Pending" ||
      order.inventoryDeducted
    ) {
      throw new Error("This order has already been processed.");
    }

    if (order.paymentMethod !== "cod" &&
        !(order.paymentMethod === "qrph" && order.paymentStatus === "Paid")) {
      throw new Error("Verify QR payment before confirming the order.");
    }

    const items = normalizeItems(order.items);

    const productIds = [
      ...new Set(items.map((item) => item.productId)),
    ];

    const snapshots = await Promise.all(
      productIds.map((id) =>
        transaction.get(doc(db, "products", id))
      )
    );

    const products = new Map();

    snapshots.forEach((snapshot) => {
      if (!snapshot.exists()) {
        throw new Error("An ordered product no longer exists.");
      }

      products.set(snapshot.id, snapshot.data());
    });

    let subtotalCentavos = 0;

    const verifiedItems = [];

    for (const item of items) {
      const product = products.get(item.productId);

      if (!product.active) {
        throw new Error(`${product.name} is inactive.`);
      }

      const stock = Number(product.stock?.[item.size]);

      if (
        !Number.isSafeInteger(stock) ||
        stock < item.quantity
      ) {
        throw new Error(
          `Insufficient stock: ${product.name} (${item.size}).`
        );
      }

      const price = Number(product.price);

      if (!Number.isFinite(price) || price <= 0) {
        throw new Error("Invalid product price.");
      }

      const priceCentavos = Math.round(price * 100);

      const lineTotalCentavos =
        priceCentavos * item.quantity;

      subtotalCentavos += lineTotalCentavos;

      verifiedItems.push({
        productId: item.productId,
        name: product.name || "",
        image: product.image || "",
        collection: product.collection || "",
        size: item.size,
        quantity: item.quantity,
        price: priceCentavos / 100,
        lineTotal: lineTotalCentavos / 100,
      });
    }

    const subtotal = subtotalCentavos / 100;

    const shippingFee = order.deliveryMethod === "personal" ? 0 : SHIPPING_FEE;
    if (order.estimatedShippingFee !== shippingFee) throw new Error("Invalid shipping fee.");
    const totalAmount = subtotal + shippingFee;

    if (
      Math.round(Number(order.estimatedTotal) * 100) !==
      Math.round(totalAmount * 100)
    ) {
      throw new Error(
        "Order price has changed. Review with the customer before confirming."
      );
    }

    // All reads and validation are completed.
    // Inventory writes begin here.

    for (const item of verifiedItems) {
      const product = products.get(item.productId);

      const previousStock = Number(
        product.stock[item.size]
      );

      const newStock = previousStock - item.quantity;

      transaction.update(
        doc(db, "products", item.productId),
        {
          [`stock.${item.size}`]: newStock,
          updatedAt: serverTimestamp(),
        }
      );

      const logRef = doc(
        collection(db, "inventoryLogs")
      );

      transaction.set(logRef, {
        productId: item.productId,
        productName: item.name,
        size: item.size,
        type: "remove",
        quantity: item.quantity,
        previousStock,
        newStock,
        change: -item.quantity,
        reason: `Order ${orderId}`,
        adminId: admin.uid,
        adminEmail: admin.email || "",
        createdAt: serverTimestamp(),
      });
    }

    transaction.update(orderRef, {
      items: verifiedItems,
      subtotal,
      shippingFee: shippingFee,
      totalAmount,
      orderStatus: "Confirmed",
      inventoryDeducted: true,
      confirmedBy: admin.uid,
      confirmedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return {
      orderId,
      totalAmount,
    };
  });
}