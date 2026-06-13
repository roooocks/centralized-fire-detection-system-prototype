import { RadioTower } from "lucide-react";
import StatusPill from "../common/StatusPill";
import type { Sensor } from "../../types/monitoring";
import { formatDateTimeInSeoul } from "../../utils/formatDateTime";
import { formatTemperature } from "../../utils/formatTemperature";

export default function SensorStatusCard({ sensor }: { sensor: Sensor }) {
  const temperatureLabel = formatTemperature(sensor.temperature);
  const lastHeartbeatLabel = formatDateTimeInSeoul(sensor.lastHeartbeat);

  return (
    <article className="grid grid-cols-[72px_minmax(0,1fr)_140px] items-center gap-4 border border-[var(--line-strong)] bg-[var(--panel)] px-4 py-4">
      <div className="flex h-14 w-14 items-center justify-center border border-[var(--line)] bg-[var(--panel-2)] text-[var(--text-dim)]">
        <RadioTower className="h-7 w-7" strokeWidth={1.6} />
      </div>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-3">
          <h3 className="text-lg font-semibold text-[var(--text-main)]">ID : {sensor.sensorId}</h3>
          <StatusPill status={sensor.status} />
        </div>
        <p className="mt-1 truncate text-base text-[var(--text-main)]">{sensor.description}</p>
        <p className="mt-1 text-sm text-[var(--text-dim)]">수신시간 : {lastHeartbeatLabel}</p>
      </div>
      <div className="justify-self-end text-right">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-[var(--text-dim)]">
            온도
          </p>
          <p className="mt-1 text-sm font-medium text-[var(--text-main)]">{temperatureLabel}</p>
        </div>
        <div className="mt-3">
          <p className="text-[11px] uppercase tracking-[0.22em] text-[var(--text-dim)]">
            게이트웨이
          </p>
          <p className="mt-1 text-sm font-medium text-[var(--text-main)]">{sensor.gatewayId}</p>
        </div>
      </div>
    </article>
  );
}
