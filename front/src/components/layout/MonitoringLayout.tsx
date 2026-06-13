import { Outlet } from "react-router-dom";
import AlertPopup from "./AlertPopup";
import AppSidebar from "./AppSidebar";
import AppTopbar from "./AppTopbar";

export default function MonitoringLayout() {
  return (
    <div className="flex h-screen min-h-screen bg-[var(--app-bg)] text-[var(--text-main)]">
      <AppSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <AppTopbar />
        <main className="min-h-0 flex-1 overflow-auto p-5">
          <Outlet />
        </main>
      </div>
      <AlertPopup />
    </div>
  );
}
