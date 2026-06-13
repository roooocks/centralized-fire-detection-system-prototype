import type { SensorStatus } from "../../types/monitoring";

export type FireAlertSocketPayload = {
  gatewayId: string;
  sensorId: string;
  flame: boolean;
  temperature: number;
  status: SensorStatus;
  heartbeatAt: string;
  receivedAt: string;
};

export type RawFireAlertSocketPayload = {
  gatewayId?: string | number | null;
  gateway_id?: string | number | null;
  sensorId?: string | number | null;
  sensor_id?: string | number | null;
  flame?: boolean | null;
  temperature?: number | string | null;
  status?: SensorStatus | string | null;
  heartbeatAt?: string | null;
  heartbeat_at?: string | null;
  detected_at?: string | null;
  receivedAt?: string | null;
  received_at?: string | null;
  last_heartbeat?: string | null;
};
