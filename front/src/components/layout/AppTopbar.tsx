import { Link, useLocation, useNavigate } from "react-router-dom";
import { BellRing, LogOut, ShieldCheck } from "lucide-react";
import useMonitoring from "../../hooks/useMonitoring";

function TopbarStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="min-w-24 border border-[var(--line)] bg-[var(--panel)] px-3 py-2">
      <p className="text-[10px] uppercase tracking-[0.22em] text-[var(--text-dim)]">
        {label}
      </p>
      <p className="mt-1 text-lg font-semibold text-[var(--text-main)]">
        {value}
      </p>
    </div>
  );
}

export default function AppTopbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    floors,
    selectedFloorId,
    isAuthChecking,
    isAuthenticated,
    user,
    logout,
    getStatusCount,
  } = useMonitoring();
  const selectedFloor = floors.find((floor) => floor.id === selectedFloorId);
  const pageTitle =
    location.pathname === "/sensors"
      ? "감지기 상태 목록"
      : location.pathname === "/events"
        ? "화재 기록 목록"
        : "층별 화면 모니터링";

  return (
    <header className="border-b border-[var(--line-strong)] bg-[var(--panel)] px-6 py-4">
      <div className="flex items-center justify-between gap-6">
        <div>
          <p className="text-[11px] uppercase tracking-[0.28em] text-[var(--text-dim)]">
            현재 층
          </p>
          <div className="mt-1 flex items-end gap-4">
            <h2 className="text-2xl font-semibold tracking-[0.06em] text-[var(--text-main)]">
              {selectedFloor?.name}
            </h2>
            <p className="pb-0.5 text-sm text-[var(--text-dim)]">{pageTitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <TopbarStat label="정상" value={getStatusCount("active")} />
          <TopbarStat label="주의" value={getStatusCount("suspect")} />
          <TopbarStat label="화재" value={getStatusCount("alert")} />
          <TopbarStat label="오프라인" value={getStatusCount("disconnect")} />

          {isAuthChecking ? (
            <div className="border border-[var(--line)] bg-[var(--panel-2)] px-4 py-3 text-sm font-medium text-[var(--text-dim)]">
              확인 중
            </div>
          ) : isAuthenticated ? (
            <div className="flex items-center gap-3 border border-[var(--line)] bg-[var(--panel-2)] px-4 py-3">
              <ShieldCheck
                className="h-4 w-4 text-[var(--status-active)]"
                strokeWidth={1.8}
              />
              <div>
                <p className="text-[10px] uppercase tracking-[0.22em] text-[var(--text-dim)]">
                  관리자
                </p>
                <p className="text-sm font-medium text-[var(--text-main)]">
                  {user?.userId}
                </p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await logout();
                  navigate("/login");
                }}
                className="flex items-center gap-2 border border-[var(--line)] px-3 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--text-dim)] transition hover:border-[var(--line-strong)] hover:text-[var(--text-main)]"
              >
                <LogOut className="h-3.5 w-3.5" />
                로그아웃
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="flex items-center gap-2 border border-[var(--status-alert)] bg-[var(--status-alert)] px-4 py-3 text-sm font-semibold uppercase tracking-[0.08em] text-white transition hover:bg-[#cb2d25]"
            >
              <BellRing className="h-4 w-4" />
              로그인
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
