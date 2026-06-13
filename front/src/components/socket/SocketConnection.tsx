import { useEffect } from "react";
import { createSocketClient } from "../../api/socket/socketClient";
import type {
  FireAlertSocketPayload,
  RawFireAlertSocketPayload,
} from "../../api/socket/socket.types";
import useMonitoring from "../../hooks/useMonitoring";
import type { SensorStatus } from "../../types/monitoring";

function normalizeStatus(status: RawFireAlertSocketPayload["status"], flame?: boolean | null): SensorStatus {
  if (status === "disconnect" || status === "active" || status === "suspect" || status === "alert") {
    return status;
  }

  return flame ? "alert" : "suspect";
}

function toPayloadValue(value: string | number | null | undefined) {
  return value === null || value === undefined ? "" : String(value).trim();
}

function normalizeFireAlertPayload(
  payload: RawFireAlertSocketPayload,
): FireAlertSocketPayload | null {
  const sensorId = toPayloadValue(payload.sensorId ?? payload.sensor_id);

  if (!sensorId) {
    return null;
  }

  const now = new Date().toISOString();
  const heartbeatAt =
    payload.heartbeatAt ?? payload.heartbeat_at ?? payload.detected_at ?? payload.last_heartbeat ?? now;

  return {
    gatewayId: toPayloadValue(payload.gatewayId ?? payload.gateway_id) || "-",
    sensorId,
    flame: payload.flame ?? false,
    temperature: payload.temperature === null || payload.temperature === undefined
      ? 0
      : Number(payload.temperature),
    status: normalizeStatus(payload.status, payload.flame),
    heartbeatAt,
    receivedAt: payload.receivedAt ?? payload.received_at ?? now,
  };
}

export default function SocketConnection() {
  const { applyFireAlert } = useMonitoring();

  useEffect(() => {
    const socket = createSocketClient();

    socket.on("connect", () => {
      console.log("[socket] connected", socket.id);
    });

    socket.on("disconnect", (reason) => {
      console.log("[socket] disconnected", reason);
    });

    socket.on("connect_error", (error) => {
      console.error("[socket] connect_error", error.message);
    });

    socket.on("fire:alert", (payload: RawFireAlertSocketPayload) => {
      console.log("[socket] fire:alert", payload);
      const normalizedPayload = normalizeFireAlertPayload(payload);

      if (!normalizedPayload) {
        console.warn("[socket] fire:alert ignored: missing sensorId", payload);
        return;
      }

      applyFireAlert(normalizedPayload);
    });

    return () => {
      socket.disconnect();
    };
  }, [applyFireAlert]);

  return null;
}
