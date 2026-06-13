import { statusLabels } from "../../data/mockMonitoringData";
import type { SensorStatus } from "../../types/monitoring";

const statusClassName: Record<SensorStatus, string> = {
  disconnect: "bg-[rgba(120,136,153,0.18)] text-[var(--status-disconnect)] border-[rgba(120,136,153,0.4)]",
  active: "bg-[rgba(53,155,106,0.18)] text-[var(--status-active)] border-[rgba(53,155,106,0.4)]",
  suspect: "bg-[rgba(245,158,11,0.18)] text-[var(--status-suspect)] border-[rgba(245,158,11,0.4)]",
  alert: "bg-[rgba(225,79,61,0.18)] text-[var(--status-alert)] border-[rgba(225,79,61,0.4)]",
};

export default function StatusPill({ status }: { status: SensorStatus }) {
  return (
    <span className={`inline-flex border px-2 py-1 text-[11px] font-semibold tracking-[0.12em] ${statusClassName[status]}`}>
      {statusLabels[status]}
    </span>
  );
}
