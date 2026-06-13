import { Outlet } from "react-router";
import Header from "../../components/Header";

export default function Default() {
  return (
    <div className="flex h-dvh flex-col">
      <Header />
      {/* overflow-hidden이 안먹으니 확인 필요 */}
      <div className="relative flex-1 overflow-hidden">
        <Outlet />
      </div>
    </div>
  );
}
