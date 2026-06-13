import { useState, type FormEvent } from "react";
import { LockKeyhole, Shield, UserRound } from "lucide-react";
import { useNavigate } from "react-router-dom";
import useMonitoring from "../../hooks/useMonitoring";

export default function LoginPage() {
  const navigate = useNavigate();
  const { buildingName, login } = useMonitoring();
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!userId.trim() || !password.trim()) {
      setErrorMessage("아이디와 비밀번호를 모두 입력해야 합니다.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");
    const success = await login(userId, password);
    setIsSubmitting(false);

    if (!success) {
      setErrorMessage("아이디 또는 비밀번호가 올바르지 않습니다.");
      return;
    }

    navigate("/dashboard");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--app-bg)] px-6">
      <div className="absolute left-6 top-6 flex items-center gap-3 border border-[var(--line)] bg-[var(--panel)] px-4 py-3">
        <Shield className="h-5 w-5 text-[var(--status-alert)]" />
        <div>
          <p className="text-[11px] uppercase tracking-[0.24em] text-[var(--text-dim)]">
            모니터링
          </p>
          <p className="text-lg font-semibold text-[var(--text-main)]">{buildingName}</p>
        </div>
      </div>

      <div className="w-full max-w-[1080px] border border-[var(--line-strong)] bg-[linear-gradient(180deg,rgba(18,25,33,0.98),rgba(14,19,26,0.98))] p-12 shadow-[0_24px_48px_rgba(0,0,0,0.35)]">
        <div className="grid grid-cols-[1.1fr_0.9fr] gap-10">
          <section className="flex flex-col justify-between border border-[var(--line)] bg-[var(--panel)] p-8">
            <div>
              <p className="text-[11px] uppercase tracking-[0.3em] text-[var(--text-dim)]">
                중앙 집중 화재 감지 시스템
              </p>
              <h1 className="mt-4 text-5xl font-semibold tracking-[0.08em] text-[var(--text-main)]">
                {buildingName}
              </h1>
              <p className="mt-4 max-w-xl text-lg leading-7 text-[var(--text-dim)]">
                감지기 상태 확인, 화재 이력 조회, 층별 감지기 배치를 한 화면에서 관리하는 통합 관제 화면입니다.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-4">
              {[
                { label: "상태 감시", value: "24시간" },
                { label: "이력 기록", value: "실시간" },
                { label: "화면 연동", value: "직접 편집" },
              ].map((item) => (
                <div
                  key={item.label}
                  className="border border-[var(--line)] bg-[var(--panel-2)] px-4 py-4"
                >
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[var(--text-dim)]">
                    {item.label}
                  </p>
                  <p className="mt-2 text-2xl font-semibold text-[var(--text-main)]">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="border border-[var(--line-strong)] bg-[rgba(245,247,249,0.96)] p-8 text-[#101820]">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#4d5b6b]">
              관리자 로그인
            </p>
            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <label className="block">
                <span className="mb-2 flex items-center gap-2 text-sm font-medium">
                  <UserRound className="h-4 w-4" />
                  아이디
                </span>
                <input
                  value={userId}
                  onChange={(event) => setUserId(event.target.value)}
                  className="w-full border border-[#bcc5cd] px-4 py-3 text-base outline-none focus:border-[#395371]"
                  placeholder="관리자 아이디를 입력하세요"
                />
              </label>
              <label className="block">
                <span className="mb-2 flex items-center gap-2 text-sm font-medium">
                  <LockKeyhole className="h-4 w-4" />
                  비밀번호
                </span>
                <input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="w-full border border-[#bcc5cd] px-4 py-3 text-base outline-none focus:border-[#395371]"
                  placeholder="비밀번호를 입력하세요"
                />
              </label>

              {errorMessage ? (
                <p className="border border-[#d89b99] bg-[#f7e6e5] px-3 py-2 text-sm text-[#8a2f2a]">
                  {errorMessage}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full border border-[var(--status-alert)] bg-[var(--status-alert)] px-4 py-3 text-base font-semibold uppercase tracking-[0.1em] text-white transition hover:bg-[#cb2d25] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "로그인 중" : "로그인"}
              </button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
