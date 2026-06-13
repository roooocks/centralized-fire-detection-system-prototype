import { useContext } from "react";
import { MonitoringContext } from "../context/MonitoringStore";

export default function useMonitoring() {
  const context = useContext(MonitoringContext);

  if (!context) {
    throw new Error("useMonitoring must be used within MonitoringProvider");
  }

  return context;
}
