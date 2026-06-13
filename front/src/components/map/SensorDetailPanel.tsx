import { Pencil, Trash2 } from "lucide-react";
import StatusPill from "../common/StatusPill";
import type { Sensor } from "../../types/monitoring";
import { formatDateTimeInSeoul } from "../../utils/formatDateTime";
import { formatTemperature } from "../../utils/formatTemperature";

type SensorDetailPanelProps = {
  sensor: Sensor | null;
  isAuthenticated: boolean;
  isEditingName: boolean;
  isSavingDescription: boolean;
  isDeleting: boolean;
  errorMessage: string;
  descriptionDraft: string;
  onDescriptionChange: (value: string) => void;
  onToggleEditing: () => void;
  onSaveDescription: () => void;
  onDelete: () => void;
};

export default function SensorDetailPanel({
  sensor,
  isAuthenticated,
  isEditingName,
  isSavingDescription,
  isDeleting,
  errorMessage,
  descriptionDraft,
  onDescriptionChange,
  onToggleEditing,
  onSaveDescription,
  onDelete,
}: SensorDetailPanelProps) {
  const temperatureLabel = formatTemperature(sensor?.temperature);
  const lastHeartbeatLabel = formatDateTimeInSeoul(sensor?.lastHeartbeat);

  return (
    <section className="border border-[var(--line-strong)] bg-[var(--panel)]">
      <div className="border-b border-[var(--line)] px-4 py-3">
        <p className="text-[11px] uppercase tracking-[0.22em] text-[var(--text-dim)]">
          감지기 상세
        </p>
      </div>

      {sensor ? (
        <div className="space-y-3 px-4 py-4 text-sm">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-[var(--text-dim)]">
              감지기 ID
            </p>
            <h3 className="mt-1 text-xl font-semibold text-[var(--text-main)]">
              {sensor.sensorId}
            </h3>
          </div>

          <div className="flex items-center justify-between">
            <StatusPill status={sensor.status} />
            <p className="text-xs text-[var(--text-dim)]">게이트웨이 {sensor.gatewayId}</p>
          </div>

          <div>
            <p className="mb-1 text-[11px] uppercase tracking-[0.22em] text-[var(--text-dim)]">
              위치
            </p>
            {isEditingName ? (
              <input
                value={descriptionDraft}
                onChange={(event) => onDescriptionChange(event.target.value)}
                disabled={isSavingDescription}
                className="w-full border border-[var(--line)] bg-[var(--panel-2)] px-3 py-2 text-sm outline-none focus:border-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-60"
              />
            ) : (
              <p className="text-base font-medium text-[var(--text-main)]">{sensor.description}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="border border-[var(--line)] bg-[var(--panel-2)] px-3 py-2">
              <p className="text-[11px] uppercase tracking-[0.22em] text-[var(--text-dim)]">
                층수
              </p>
              <p className="mt-1 text-[var(--text-main)]">{sensor.floorId}층</p>
            </div>
            <div className="border border-[var(--line)] bg-[var(--panel-2)] px-3 py-2">
              <p className="text-[11px] uppercase tracking-[0.22em] text-[var(--text-dim)]">
                온도
              </p>
              <p className="mt-1 text-[var(--text-main)]">{temperatureLabel}</p>
            </div>
            <div className="border border-[var(--line)] bg-[var(--panel-2)] px-3 py-2">
              <p className="text-[11px] uppercase tracking-[0.22em] text-[var(--text-dim)]">
                수신 시간
              </p>
              <p className="mt-1 text-[var(--text-main)]">{lastHeartbeatLabel}</p>
            </div>
          </div>

          <div className="border border-[var(--line)] bg-[var(--panel-2)] px-3 py-2">
            <p className="text-[11px] uppercase tracking-[0.22em] text-[var(--text-dim)]">
              좌표
            </p>
            <p className="mt-1 text-[var(--text-main)]">
              X {sensor.x.toFixed(2)} / Y {sensor.y.toFixed(2)}
            </p>
          </div>

          {isAuthenticated ? (
            <>
              {errorMessage ? (
                <p className="text-sm font-semibold text-[var(--status-alert)]">{errorMessage}</p>
              ) : null}
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  disabled={isSavingDescription || isDeleting}
                  onClick={isEditingName ? onSaveDescription : onToggleEditing}
                  className="flex items-center gap-2 border border-[var(--status-active)] bg-[rgba(53,155,106,0.18)] px-3 py-2 text-sm font-semibold text-[var(--status-active)] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Pencil className="h-4 w-4" />
                  {isSavingDescription ? "저장 중" : isEditingName ? "저장" : "수정"}
                </button>
                <button
                  type="button"
                  disabled={isSavingDescription || isDeleting}
                  onClick={onDelete}
                  className="flex items-center gap-2 border border-[var(--status-alert)] bg-[rgba(225,79,61,0.18)] px-3 py-2 text-sm font-semibold text-[var(--status-alert)] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Trash2 className="h-4 w-4" />
                  {isDeleting ? "삭제 중" : "삭제"}
                </button>
              </div>
            </>
          ) : null}
        </div>
      ) : (
        <div className="px-4 py-6 text-sm text-[var(--text-dim)]">
          도면에서 감지기를 선택하면 상세 정보가 여기에 표시됩니다.
        </div>
      )}
    </section>
  );
}
