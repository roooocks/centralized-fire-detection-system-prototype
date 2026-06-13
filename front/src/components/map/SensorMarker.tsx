import type { PointerEvent as ReactPointerEvent } from "react";
import type { Sensor } from "../../types/monitoring";

const markerClassName = {
  disconnect: "bg-[var(--status-disconnect)]",
  active: "bg-[var(--status-active)]",
  suspect: "bg-[var(--status-suspect)]",
  alert: "bg-[var(--status-alert)]",
};

type SensorMarkerProps = {
  sensor: Sensor;
  selected: boolean;
  draggable: boolean;
  onSelect: (sensorId: number) => void;
  onPointerDown: (event: ReactPointerEvent<HTMLButtonElement>, sensorId: number) => void;
};

export default function SensorMarker({
  sensor,
  selected,
  draggable,
  onSelect,
  onPointerDown,
}: SensorMarkerProps) {
  return (
    <>
      <button
        type="button"
        data-marker="sensor-marker"
        onClick={() => onSelect(sensor.id)}
        onPointerDown={(event) => onPointerDown(event, sensor.id)}
        className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[rgba(12,18,26,0.75)] shadow-[0_0_0_3px_rgba(255,255,255,0.55)] transition ${
          markerClassName[sensor.status]
        } ${selected ? "h-11 w-11" : "h-9 w-9"} ${draggable ? "cursor-grab" : "cursor-pointer"}`}
        style={{ left: `${sensor.x}%`, top: `${sensor.y}%` }}
        aria-label={sensor.description}
      >
        <span className="sr-only">{sensor.sensorId}</span>
      </button>

      <div
        className="pointer-events-none absolute -translate-x-1/2 border border-[var(--line-strong)] bg-[rgba(255,255,255,0.96)] px-2 py-1 text-xs font-medium text-[#101820]"
        style={{ left: `${sensor.x}%`, top: `calc(${sensor.y}% + 34px)` }}
      >
        {sensor.description}
      </div>
    </>
  );
}
