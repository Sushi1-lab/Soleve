import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import {
  subscribeToMaintenance,
} from "../services/maintenanceService";

const MaintenanceContext = createContext(null);

export function MaintenanceProvider({ children }) {
  const [maintenance, setMaintenance] = useState({
    enabled: false,
    message: "",
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const unsubscribe = subscribeToMaintenance(
      (data) => {
        setMaintenance(data);
        setLoading(false);
        setError("");
      },
      (err) => {
        console.error("Maintenance error:", err);

        setError(
          "Unable to retrieve store status."
        );

        setLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  return (
    <MaintenanceContext.Provider
      value={{
        maintenance,
        loading,
        error,
      }}
    >
      {children}
    </MaintenanceContext.Provider>
  );
}

export function useMaintenance() {
  const context = useContext(MaintenanceContext);

  if (!context) {
    throw new Error(
      "useMaintenance must be used inside MaintenanceProvider."
    );
  }

  return context;
}