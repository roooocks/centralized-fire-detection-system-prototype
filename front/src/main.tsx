import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import SocketConnection from "./components/socket/SocketConnection";
import "./css/index.css";
import { MonitoringProvider } from "./context/MonitoringContext";
import Route from "./router";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <MonitoringProvider>
      <SocketConnection />
      <Route />
    </MonitoringProvider>
  </StrictMode>,
);
