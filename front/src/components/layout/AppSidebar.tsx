import { useMemo, useState, type FormEvent } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ChevronRight,
  ChevronUp,
  ChevronDown,
  Flame,
  LayoutGrid,
  Pencil,
  Plus,
  RadioTower,
  ShieldAlert,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import useMonitoring from "../../hooks/useMonitoring";

const navigationItems = [
  { to: "/dashboard", label: "도면 보기", icon: LayoutGrid },
  { to: "/sensors", label: "감지기 상태", icon: RadioTower },
  { to: "/events", label: "화재 기록", icon: Flame },
];

export default function AppSidebar() {
  const location = useLocation();
  const {
    buildingName,
    floors,
    selectedFloorId,
    sensors,
    selectFloor,
    isAuthenticated,
    createFloor,
    renameFloor,
    moveFloor,
    deleteFloor,
  } = useMonitoring();
  const [showCreateFloor, setShowCreateFloor] = useState(false);
  const [newFloorName, setNewFloorName] = useState("");
  const [isCreatingFloor, setIsCreatingFloor] = useState(false);
  const [createFloorError, setCreateFloorError] = useState("");
  const [movingFloorId, setMovingFloorId] = useState<number | null>(null);
  const [moveFloorError, setMoveFloorError] = useState("");
  const [renamingFloorId, setRenamingFloorId] = useState<number | null>(null);
  const [deletingFloorId, setDeletingFloorId] = useState<number | null>(null);
  const [floorMutationError, setFloorMutationError] = useState("");
  const [editingFloorId, setEditingFloorId] = useState<number | null>(null);
  const [editingFloorName, setEditingFloorName] = useState("");
  const orderedFloors = useMemo(
    () => [...floors].sort((left, right) => left.orderIndex - right.orderIndex),
    [floors],
  );
  const hasFireAlert = sensors.some((sensor) => sensor.status === "alert");
  const BuildingStatusIcon = hasFireAlert ? ShieldAlert : ShieldCheck;

  const handleCreateFloor = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!newFloorName.trim() || isCreatingFloor) {
      return;
    }

    setIsCreatingFloor(true);
    setCreateFloorError("");

    const created = await createFloor({ name: newFloorName });

    setIsCreatingFloor(false);

    if (!created) {
      setCreateFloorError("층 추가에 실패했습니다.");
      return;
    }

    setNewFloorName("");
    setShowCreateFloor(false);
  };

  const handleMoveFloor = async (floorId: number, direction: "up" | "down") => {
    if (movingFloorId !== null) {
      return;
    }

    setMovingFloorId(floorId);
    setMoveFloorError("");

    const moved = await moveFloor({ floorId, direction });

    setMovingFloorId(null);

    if (!moved) {
      setMoveFloorError("층 순서 저장에 실패했습니다.");
    }
  };

  const handleRenameFloor = async (floorId: number) => {
    if (!editingFloorName.trim() || renamingFloorId !== null) {
      return;
    }

    setRenamingFloorId(floorId);
    setFloorMutationError("");

    const renamed = await renameFloor({ floorId, name: editingFloorName });

    setRenamingFloorId(null);

    if (!renamed) {
      setFloorMutationError("층 이름 변경에 실패했습니다.");
      return;
    }

    setEditingFloorId(null);
    setEditingFloorName("");
  };

  const handleDeleteFloor = async (floorId: number) => {
    if (deletingFloorId !== null) {
      return;
    }

    setDeletingFloorId(floorId);
    setFloorMutationError("");

    const deleted = await deleteFloor({ floorId });

    setDeletingFloorId(null);

    if (!deleted) {
      setFloorMutationError("층 삭제에 실패했습니다.");
    }
  };

  return (
    <aside className="flex w-64 shrink-0 flex-col overflow-y-auto border-r border-[var(--line-strong)] bg-[var(--panel-2)]">
      <div className="border-b border-[var(--line-strong)] px-5 py-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-[0.28em] text-[var(--text-dim)]">건물</p>
            <h1 className="mt-1 text-3xl font-semibold tracking-[0.12em] text-[var(--text-main)]">
              {buildingName}
            </h1>
          </div>
          <BuildingStatusIcon
            className={`h-7 w-7 ${
              hasFireAlert ? "text-[var(--status-alert)]" : "text-[var(--status-active)]"
            }`}
            strokeWidth={1.6}
          />
        </div>
      </div>

      <div className="border-b border-[var(--line)] px-4 py-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--text-dim)]">
            층 선택
          </p>
          {isAuthenticated ? (
            <button
              type="button"
              onClick={() => {
                setCreateFloorError("");
                setShowCreateFloor((current) => !current);
              }}
              className="flex items-center gap-1 border border-[var(--line)] px-2 py-1 text-[11px] font-semibold text-[var(--text-dim)] transition hover:border-[var(--line-strong)] hover:text-[var(--text-main)]"
            >
              <Plus className="h-3.5 w-3.5" />
              층 추가
            </button>
          ) : null}
        </div>

        {isAuthenticated && showCreateFloor ? (
          <form
            onSubmit={handleCreateFloor}
            className="mb-3 space-y-2 border border-[var(--line)] bg-[var(--panel)] p-3"
          >
            <input
              value={newFloorName}
              onChange={(event) => {
                setCreateFloorError("");
                setNewFloorName(event.target.value);
              }}
              placeholder="예: 4층"
              disabled={isCreatingFloor}
              className="w-full border border-[var(--line)] bg-[var(--panel-2)] px-3 py-2 text-sm text-[var(--text-main)] outline-none placeholder:text-[var(--text-dim)] focus:border-[var(--accent)]"
            />
            {createFloorError ? (
              <p className="text-xs font-semibold text-[var(--status-alert)]">
                {createFloorError}
              </p>
            ) : null}
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={!newFloorName.trim() || isCreatingFloor}
                className="flex-1 border border-[var(--status-active)] bg-[rgba(53,155,106,0.18)] px-3 py-2 text-xs font-semibold text-[var(--status-active)] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isCreatingFloor ? "추가 중" : "추가"}
              </button>
              <button
                type="button"
                disabled={isCreatingFloor}
                onClick={() => {
                  setNewFloorName("");
                  setCreateFloorError("");
                  setShowCreateFloor(false);
                }}
                className="flex-1 border border-[var(--line)] px-3 py-2 text-xs font-semibold text-[var(--text-dim)] disabled:cursor-not-allowed disabled:opacity-50"
              >
                취소
              </button>
            </div>
          </form>
        ) : null}

        {moveFloorError ? (
          <p className="mb-3 text-xs font-semibold text-[var(--status-alert)]">
            {moveFloorError}
          </p>
        ) : null}
        {floorMutationError ? (
          <p className="mb-3 text-xs font-semibold text-[var(--status-alert)]">
            {floorMutationError}
          </p>
        ) : null}

        <div className="space-y-2">
          {orderedFloors.map((floor, index) => {
            const selected = floor.id === selectedFloorId;
            const isEditing = editingFloorId === floor.id;
            const canMoveUp = index > 0;
            const canMoveDown = index < orderedFloors.length - 1;
            const canDelete = orderedFloors.length > 1;
            const isMoving = movingFloorId === floor.id;
            const isMoveLocked = movingFloorId !== null;
            const isRenaming = renamingFloorId === floor.id;
            const isDeleting = deletingFloorId === floor.id;
            const isMutationLocked = renamingFloorId !== null || deletingFloorId !== null;

            return (
              <div
                key={floor.id}
                className={`border ${
                  selected
                    ? "border-[var(--accent)] bg-[var(--panel-3)]"
                    : "border-[var(--line)] bg-[var(--panel)]"
                }`}
              >
                {isEditing ? (
                  <div className="space-y-2 p-3">
                    <input
                      value={editingFloorName}
                      onChange={(event) => {
                        setFloorMutationError("");
                        setEditingFloorName(event.target.value);
                      }}
                      disabled={isRenaming}
                      className="w-full border border-[var(--line)] bg-[var(--panel-2)] px-3 py-2 text-sm text-[var(--text-main)] outline-none focus:border-[var(--accent)]"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={!editingFloorName.trim() || isRenaming}
                        onClick={() => {
                          void handleRenameFloor(floor.id);
                        }}
                        className="flex-1 border border-[var(--status-active)] bg-[rgba(53,155,106,0.18)] px-3 py-2 text-xs font-semibold text-[var(--status-active)] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isRenaming ? "저장 중" : "저장"}
                      </button>
                      <button
                        type="button"
                        disabled={isRenaming}
                        onClick={() => {
                          setEditingFloorId(null);
                          setEditingFloorName("");
                        }}
                        className="flex-1 border border-[var(--line)] px-3 py-2 text-xs font-semibold text-[var(--text-dim)] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        취소
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 p-2">
                    <button
                      type="button"
                      onClick={() => selectFloor(floor.id)}
                      className={`flex min-w-0 flex-1 items-center justify-between gap-2 px-2 py-2 text-left text-sm transition ${
                        selected
                          ? "text-[var(--text-main)]"
                          : "text-[var(--text-dim)] hover:text-[var(--text-main)]"
                      }`}
                    >
                      <span className="min-w-[3ch] truncate font-medium">{floor.name}</span>
                      <ChevronRight className="h-4 w-4 shrink-0" />
                    </button>

                    {isAuthenticated ? (
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          disabled={!canMoveUp || isMoveLocked}
                          onClick={() => {
                            void handleMoveFloor(floor.id, "up");
                          }}
                          className="border border-[var(--line)] p-2 text-[var(--text-dim)] transition hover:border-[var(--line-strong)] hover:text-[var(--text-main)] disabled:cursor-not-allowed disabled:opacity-40"
                          aria-label={`${floor.name} 위로 이동`}
                        >
                          <ChevronUp className={`h-3.5 w-3.5 ${isMoving ? "opacity-60" : ""}`} />
                        </button>
                        <button
                          type="button"
                          disabled={!canMoveDown || isMoveLocked}
                          onClick={() => {
                            void handleMoveFloor(floor.id, "down");
                          }}
                          className="border border-[var(--line)] p-2 text-[var(--text-dim)] transition hover:border-[var(--line-strong)] hover:text-[var(--text-main)] disabled:cursor-not-allowed disabled:opacity-40"
                          aria-label={`${floor.name} 아래로 이동`}
                        >
                          <ChevronDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={isMutationLocked}
                          onClick={() => {
                            setFloorMutationError("");
                            setEditingFloorId(floor.id);
                            setEditingFloorName(floor.name);
                          }}
                          className="border border-[var(--line)] p-2 text-[var(--text-dim)] transition hover:border-[var(--line-strong)] hover:text-[var(--text-main)] disabled:cursor-not-allowed disabled:opacity-40"
                          aria-label={`${floor.name} 이름 수정`}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={!canDelete || isMutationLocked}
                          onClick={() => {
                            void handleDeleteFloor(floor.id);
                          }}
                          className="border border-[var(--line)] p-2 text-[var(--status-alert)] transition hover:border-[var(--status-alert)] hover:bg-[rgba(225,79,61,0.12)] disabled:cursor-not-allowed disabled:opacity-40"
                          aria-label={`${floor.name} 삭제`}
                        >
                          <Trash2 className={`h-3.5 w-3.5 ${isDeleting ? "opacity-60" : ""}`} />
                        </button>
                      </div>
                    ) : null}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <nav className="flex-1 px-3 py-4">
        <p className="mb-3 px-2 text-xs font-semibold uppercase tracking-[0.22em] text-[var(--text-dim)]">
          모니터링
        </p>
        <div className="space-y-1.5">
          {navigationItems.map(({ to, label, icon: Icon }) => {
            const active = location.pathname === to;

            return (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-3 border px-3 py-3 text-sm transition ${
                  active
                    ? "border-[var(--accent)] bg-[var(--panel-3)] text-[var(--text-main)]"
                    : "border-transparent text-[var(--text-dim)] hover:border-[var(--line)] hover:bg-[var(--panel)] hover:text-[var(--text-main)]"
                }`}
              >
                <Icon className="h-4 w-4" strokeWidth={1.8} />
                <span>{label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </aside>
  );
}
