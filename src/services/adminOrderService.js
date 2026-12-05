import { doc, onSnapshot, runTransaction, serverTimestamp } from "firebase/firestore";
import { db, auth } from "../firebase";
import { confirmOrder, subscribeToAdminOrders } from "./orderService";
export { confirmOrder, subscribeToAdminOrders };
const STATUS_TRANSITIONS = { Confirmed: ["Preparing"], Preparing: ["Shipped"], Shipped: ["Delivered"], Delivered: [], Cancelled: [], Pending: [] };
function requireAdminSession() {
  const user = auth.currentUser;
  if (!user || user.uid !== "FQWcAsCnK0cxmksD0KBkgW4PaiG2") throw new Error("Administrator authentication required.");
  return user;
}
export function subscribeToPaymentReceipt(orderId, callback, onError) {
  requireAdminSession();
  return onSnapshot(doc(db, "paymentReceipts", orderId), snapshot => callback(snapshot.exists() ? snapshot.data() : null), onError);
}
async function reviewQRPayment(orderId, approved, reason = "") {
  const admin = requireAdminSession();
  const rejectionReason = String(reason || "").trim().slice(0, 300);
  if (!approved && !rejectionReason) throw new Error("Please provide a rejection reason.");
  const orderRef = doc(db, "orders", orderId);
  const receiptRef = doc(db, "paymentReceipts", orderId);
  return runTransaction(db, async transaction => {
    const orderSnapshot = await transaction.get(orderRef);
    const receiptSnapshot = await transaction.get(receiptRef);
    if (!orderSnapshot.exists() || !receiptSnapshot.exists()) throw new Error("Order or receipt not found.");
    const order = orderSnapshot.data();
    const receipt = receiptSnapshot.data();
    if (order.paymentMethod !== "qrph" || order.orderStatus !== "Pending" || order.inventoryDeducted || order.paymentStatus !== "Awaiting Verification" || receipt.status !== "Awaiting Verification") throw new Error("This payment is not awaiting verification.");
    if (receipt.orderId !== orderId || receipt.customerId !== order.customerId || receipt.amount !== order.estimatedTotal || !Number.isFinite(receipt.amount) || receipt.amount <= 0 || typeof receipt.referenceNumber !== "string" || !/^[A-Z0-9-]{6,64}$/.test(receipt.referenceNumber)) throw new Error("Receipt details do not match the order.");
    const reference = await transaction.get(doc(db, "paymentReferences", receipt.referenceNumber));
    if (!reference.exists() || reference.data().orderId !== orderId || reference.data().customerId !== order.customerId) throw new Error("Payment reference does not match.");
    if (approved) {
      transaction.update(orderRef, { paymentStatus: "Paid", paidAt: serverTimestamp(), paymentVerifiedBy: admin.uid, updatedAt: serverTimestamp() });
      transaction.update(receiptRef, { status: "Paid", verifiedAt: serverTimestamp(), verifiedBy: admin.uid, updatedAt: serverTimestamp() });
    } else {
      transaction.update(orderRef, { paymentStatus: "Rejected", orderStatus: "Cancelled", cancellationReason: rejectionReason, cancelledBy: admin.uid, cancelledAt: serverTimestamp(), updatedAt: serverTimestamp() });
      transaction.update(receiptRef, { status: "Rejected", rejectionReason, verifiedAt: serverTimestamp(), verifiedBy: admin.uid, updatedAt: serverTimestamp() });
    }
  });
}
export const verifyQRPayment = orderId => reviewQRPayment(orderId, true);
export const rejectQRPayment = (orderId, reason) => reviewQRPayment(orderId, false, reason);
export async function rejectOrder(orderId, reason) {
  const admin = requireAdminSession();
  const cancellationReason = String(reason || "").trim().slice(0, 300);
  if (!cancellationReason) throw new Error("Please provide a cancellation reason.");
  const orderRef = doc(db, "orders", orderId);
  return runTransaction(db, async transaction => {
    const snapshot = await transaction.get(orderRef);
    if (!snapshot.exists()) throw new Error("Order not found.");
    const order = snapshot.data();
    if (order.paymentMethod === "qrph") throw new Error("Use QR payment rejection or arrange a refund for paid orders.");
    if (order.orderStatus !== "Pending" || order.inventoryDeducted) throw new Error("Only unconfirmed pending orders can be rejected.");
    transaction.update(orderRef, { orderStatus: "Cancelled", cancellationReason, cancelledBy: admin.uid, cancelledAt: serverTimestamp(), updatedAt: serverTimestamp() });
  });
}
export async function updateOrderStatus(orderId, nextStatus, trackingNumber = "") {
  const admin = requireAdminSession();
  const orderRef = doc(db, "orders", orderId);
  return runTransaction(db, async transaction => {
    const snapshot = await transaction.get(orderRef);
    if (!snapshot.exists()) throw new Error("Order not found.");
    const order = snapshot.data();
    if (!(STATUS_TRANSITIONS[order.orderStatus] || []).includes(nextStatus)) throw new Error("Invalid order status transition.");
    if (!order.inventoryDeducted) throw new Error("Inventory must be deducted before fulfillment.");
    if (order.paymentMethod === "qrph" && order.paymentStatus !== "Paid") throw new Error("QR payment must be verified first.");
    const updates = { orderStatus: nextStatus, updatedAt: serverTimestamp(), updatedBy: admin.uid };
    if (nextStatus === "Preparing") updates.preparingAt = serverTimestamp();
    if (nextStatus === "Shipped") { updates.shippedAt = serverTimestamp(); updates.trackingNumber = String(trackingNumber || "").trim().slice(0, 100); }
    if (nextStatus === "Delivered") updates.deliveredAt = serverTimestamp();
    transaction.update(orderRef, updates);
  });
}
export async function verifyCODPayment(orderId) {
  const admin = requireAdminSession();
  const orderRef = doc(db, "orders", orderId);
  return runTransaction(db, async transaction => {
    const snapshot = await transaction.get(orderRef);
    if (!snapshot.exists()) throw new Error("Order not found.");
    const order = snapshot.data();
    if (order.paymentMethod !== "cod") throw new Error("Only COD payments can use this action.");
    if (order.orderStatus !== "Delivered") throw new Error("The order must be delivered first.");
    if (order.paymentStatus === "Paid") throw new Error("This payment is already verified.");
    transaction.update(orderRef, { paymentStatus: "Paid", paidAt: serverTimestamp(), paymentVerifiedBy: admin.uid, updatedAt: serverTimestamp() });
  });
}
