import { Navigate, RouterProvider, createBrowserRouter } from "react-router-dom";
import MonitoringLayout from "../components/layout/MonitoringLayout";
import DashboardPage from "./Page/DashboardPage";
import FireEventPage from "./Page/FireEventPage";
import LoginPage from "./Page/LoginPage";
import SensorListPage from "./Page/SensorListPage";

const router = createBrowserRouter([
  {
    path: "/login",
    Component: LoginPage,
  },
  {
    Component: MonitoringLayout,
    children: [
      {
        path: "/",
        element: <Navigate to="/dashboard" replace />,
      },
      {
        path: "/dashboard",
        Component: DashboardPage,
      },
      {
        path: "/sensors",
        Component: SensorListPage,
      },
      {
        path: "/events",
        Component: FireEventPage,
      },
    ],
  },
]);

export default function Route() {
  return <RouterProvider router={router} />;
}
