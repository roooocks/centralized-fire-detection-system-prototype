import { useMemo, useState } from "react";
import { X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import type { FireAlertSocketPayload } from "../../api/socket/socket.types";
import type { Floor, Sensor, SensorStatus } from "../../types/monitoring";
import useMonitoring from "../../hooks/useMonitoring";
import { formatDateTimeInSeoul } from "../../utils/formatDateTime";
import { formatTemperature } from "../../utils/formatTemperature";

const maxVisibleAlertCount = 3;
const largeFireMessage =
  "건물에 큰 화재가 발생했습니다. 관리자 분(들)은 빨리 건물 내 인원을 대피시켜주시기 바랍니다.";

type AlertPopupItem = {
  key: string;
  dismissKey: string;
  sensorId: string;
  status: SensorStatus;
  floor: Floor | null;
  location: string;
  temperature: number | string | null | undefined;
  time: string | null | undefined;
};

const alertTitleByStatus: Record<SensorStatus, string> = {
  disconnect: "감지기 연결 알림",
  active: "감지기 정상 알림",
  suspect: "화재 의심 알람",
  alert: "화재 감지 알람",
};

const alertColorClassName: Record<SensorStatus, string> = {
  disconnect: "text-[var(--status-disconnect)]",
  active: "text-[var(--status-active)]",
  suspect: "text-[var(--status-suspect)]",
  alert: "text-[var(--status-alert)]",
};

function normalizeSensorId(sensorId: string) {
  return sensorId.trim().toLowerCase();
}

function getSensorLocation(
  sensor: Sensor | null | undefined,
  floor: Floor | null,
  sensorId: string,
) {
  if (!sensor) {
    return `감지기 ${sensorId} / 위치 확인 중`;
  }

  return `${floor?.name ?? `${sensor.floorId}층`} / ${sensor.description}`;
}

function createSocketAlertItem(
  alert: FireAlertSocketPayload,
  sensors: Sensor[],
  floors: Floor[],
): AlertPopupItem {
  const normalizedAlertSensorId = normalizeSensorId(alert.sensorId);
  const sensor =
    sensors.find((item) => normalizeSensorId(item.sensorId) === normalizedAlertSensorId) ?? null;
  const floor = floors.find((item) => item.id === sensor?.floorId) ?? null;
  const displaySensorId = sensor?.sensorId ?? alert.sensorId;

  return {
    key: `socket-${normalizedAlertSensorId}`,
    dismissKey: `socket-${normalizedAlertSensorId}-${alert.receivedAt}`,
    sensorId: displaySensorId,
    status: alert.status,
    floor,
    location: getSensorLocation(sensor, floor, displaySensorId),
    temperature: alert.temperature,
    time: alert.heartbeatAt,
  };
}

function createSensorAlertItem(sensor: Sensor, floors: Floor[]): AlertPopupItem {
  const floor = floors.find((item) => item.id === sensor.floorId) ?? null;
  const time = sensor.detectedAt ?? sensor.lastHeartbeat;
  const normalizedSensorId = normalizeSensorId(sensor.sensorId);

  return {
    key: `sensor-${normalizedSensorId}`,
    dismissKey: `sensor-${normalizedSensorId}-${time}`,
    sensorId: sensor.sensorId,
    status: sensor.status,
    floor,
    location: getSensorLocation(sensor, floor, sensor.sensorId),
    temperature: sensor.temperature,
    time,
  };
}

export default function AlertPopup() {
  const navigate = useNavigate();
  const { floors, sensors, latestFireAlerts, selectFloor } = useMonitoring();
  const [dismissedAlertKeys, setDismissedAlertKeys] = useState<string[]>([]);

  const alertItems = useMemo(() => {
    const socketSensorIds = new Set(
      latestFireAlerts.map((alert) => normalizeSensorId(alert.sensorId)),
    );
    const socketAlertItems = latestFireAlerts.map((alert) =>
      createSocketAlertItem(alert, sensors, floors),
    );
    const sensorAlertItems = sensors
      .filter(
        (sensor) =>
          sensor.status === "alert" && !socketSensorIds.has(normalizeSensorId(sensor.sensorId)),
      )
      .map((sensor) => createSensorAlertItem(sensor, floors));

    return [...socketAlertItems, ...sensorAlertItems].filter(
      (item) => !dismissedAlertKeys.includes(item.dismissKey),
    );
  }, [dismissedAlertKeys, floors, latestFireAlerts, sensors]);

  if (alertItems.length === 0) {
    return null;
  }

  const visibleAlertItems = alertItems.slice(0, maxVisibleAlertCount);
  const hasLargeFireWarning = alertItems.length > maxVisibleAlertCount;

  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-50 flex w-80 flex-col items-stretch gap-3">
      {hasLargeFireWarning ? (
        <div className="pointer-events-auto border border-[var(--status-alert)] bg-[#fff1ef] px-4 py-3 text-[#101820] shadow-[0_18px_35px_rgba(0,0,0,0.32)]">
          <p className="text-sm font-semibold leading-5 text-[var(--status-alert)]">
            {largeFireMessage}
          </p>
        </div>
      ) : null}

      {visibleAlertItems.map((item) => (
        <div
          key={item.key}
          className="pointer-events-auto border border-[var(--line-strong)] bg-[rgba(248,249,251,0.98)] text-[#101820] shadow-[0_18px_35px_rgba(0,0,0,0.32)]"
        >
          <div className="flex items-start justify-between border-b border-[#cfd6dd] px-4 py-3">
            <div>
              <p className={`text-sm font-semibold ${alertColorClassName[item.status]}`}>
                {alertTitleByStatus[item.status]}
              </p>
              <p className="mt-1 text-base font-semibold">{item.location}</p>
            </div>
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                setDismissedAlertKeys((current) => [...current, item.dismissKey]);
              }}
              className="border border-[#cfd6dd] p-2 text-[#435160] transition hover:border-[#9ba7b2] hover:bg-[#e4e9ee] active:translate-y-px active:bg-[#d8e0e7] active:shadow-inner"
              aria-label="팝업 닫기"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              if (item.floor) {
                selectFloor(item.floor.id);
              }
              navigate("/dashboard");
            }}
            className="block w-full px-4 py-4 text-left transition hover:bg-[#e4e9ee] active:translate-y-px active:bg-[#d8e0e7] active:shadow-inner"
          >
            <p className="text-sm">감지기 {item.sensorId}</p>
            <p className="mt-1 text-sm">온도: {formatTemperature(item.temperature)}</p>
            <p className="mt-1 text-sm">시간: {formatDateTimeInSeoul(item.time)}</p>
          </button>
        </div>
      ))}
    </div>
  );
}
