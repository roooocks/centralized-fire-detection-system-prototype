import { Flame } from "lucide-react";
import type { FireEvent } from "../../types/monitoring";
import { formatTemperature } from "../../utils/formatTemperature";

export default function FireEventCard({ event }: { event: FireEvent }) {
  const temperatureLabel = formatTemperature(event.temperature);

  return (
    <article className="grid grid-cols-[72px_minmax(0,1fr)] gap-4 border border-[var(--line-strong)] bg-[var(--panel)] px-4 py-4">
      <div className="flex h-14 w-14 items-center justify-center border border-[rgba(225,79,61,0.35)] bg-[rgba(225,79,61,0.14)] text-[var(--status-alert)]">
        <Flame className="h-7 w-7" strokeWidth={1.6} />
      </div>
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-semibold text-[var(--text-main)]">ID : {event.sensorId}</h3>
          <div className="flex flex-wrap items-center gap-2">
            <div className="border border-[rgba(245,158,11,0.35)] bg-[rgba(245,158,11,0.14)] px-2 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--status-suspect)]">
              온도 {temperatureLabel}
            </div>
            <div className="border border-[rgba(225,79,61,0.35)] bg-[rgba(225,79,61,0.14)] px-2 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--status-alert)]">
              {event.flame ? "화염 감지" : "온도 이상"}
            </div>
          </div>
        </div>
        <p className="mt-1 text-base text-[var(--text-main)]">
          {event.floorName}, {event.description}
        </p>
        <p className="mt-1 text-sm text-[var(--text-dim)]">감지 시간 : {event.detectedAt}</p>
      </div>
    </article>
  );
}
