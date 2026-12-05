import {
  doc,
  runTransaction,
  serverTimestamp,
} from "firebase/firestore";

import { db, auth } from "../firebase";

import {
  confirmOrder,
  subscribeToAdminOrders,
} from "./orderService";

export {
  confirmOrder,
  subscribeToAdminOrders,
};

const STATUS_TRANSITIONS = {
  Confirmed: ["Preparing"],
  Preparing: ["Shipped"],
  Shipped: ["Delivered"],
  Delivered: [],
  Cancelled: [],
  Pending: [],
};

function requireAdminSession() {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("Authentication required.");
  }

  return user;
}

// Reject a pending order.
// No inventory restoration is needed because
// pending orders have not deducted inventory.

export async function rejectOrder(
  orderId,
  reason
) {
  const admin = requireAdminSession();

  const cancellationReason =
    String(reason || "").trim();

  if (!cancellationReason) {
    throw new Error(
      "Please provide a cancellation reason."
    );
  }

  const orderRef = doc(db, "orders", orderId);

  return runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(orderRef);

    if (!snapshot.exists()) {
      throw new Error("Order not found.");
    }

    const order = snapshot.data();

    if (
      order.orderStatus !== "Pending" ||
      order.inventoryDeducted
    ) {
      throw new Error(
        "Only unconfirmed pending orders can be rejected."
      );
    }

    transaction.update(orderRef, {
      orderStatus: "Cancelled",
      cancellationReason:
        cancellationReason.slice(0, 300),
      cancelledBy: admin.uid,
      cancelledAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });
}

// Update order fulfillment status.

export async function updateOrderStatus(
  orderId,
  nextStatus,
  trackingNumber = ""
) {
  const admin = requireAdminSession();

  const orderRef = doc(db, "orders", orderId);

  return runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(orderRef);

    if (!snapshot.exists()) {
      throw new Error("Order not found.");
    }

    const order = snapshot.data();

    const allowed =
      STATUS_TRANSITIONS[order.orderStatus] || [];

    if (!allowed.includes(nextStatus)) {
      throw new Error(
        "Invalid order status transition."
      );
    }

    if (!order.inventoryDeducted) {
      throw new Error(
        "Inventory must be deducted before fulfillment."
      );
    }

    const updates = {
      orderStatus: nextStatus,
      updatedAt: serverTimestamp(),
      updatedBy: admin.uid,
    };

    if (nextStatus === "Preparing") {
      updates.preparingAt = serverTimestamp();
    }

    if (nextStatus === "Shipped") {
      updates.shippedAt = serverTimestamp();

      updates.trackingNumber =
        String(trackingNumber || "")
          .trim()
          .slice(0, 100);
    }

    if (nextStatus === "Delivered") {
      updates.deliveredAt = serverTimestamp();
    }

    transaction.update(orderRef, updates);
  });
}

// Verify actual COD payment collection.

export async function verifyCODPayment(orderId) {
  const admin = requireAdminSession();

  const orderRef = doc(db, "orders", orderId);

  return runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(orderRef);

    if (!snapshot.exists()) {
      throw new Error("Order not found.");
    }

    const order = snapshot.data();

    if (order.paymentMethod !== "cod") {
      throw new Error(
        "Only COD payments can be verified manually."
      );
    }

    if (order.orderStatus !== "Delivered") {
      throw new Error(
        "The order must be delivered first."
      );
    }

    if (order.paymentStatus === "Paid") {
      throw new Error(
        "This payment is already verified."
      );
    }

    transaction.update(orderRef, {
      paymentStatus: "Paid",
      paidAt: serverTimestamp(),
      paymentVerifiedBy: admin.uid,
      updatedAt: serverTimestamp(),
    });
  });
}