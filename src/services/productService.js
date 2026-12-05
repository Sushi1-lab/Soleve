import {
  collection,
  query,
  where,
  onSnapshot,
} from "firebase/firestore";

import { db } from "../firebase";

export const subscribeToProducts = (
  callback,
  onError
) => {
  const productsRef = collection(db, "products");

  const productsQuery = query(
    productsRef,
    where("active", "==", true)
  );

  return onSnapshot(
    productsQuery,
    (snapshot) => {
      const products = snapshot.docs.map((doc) => ({
        ...doc.data(),
        id: doc.id,
      }));

      callback(products);
    },
    onError
  );
};