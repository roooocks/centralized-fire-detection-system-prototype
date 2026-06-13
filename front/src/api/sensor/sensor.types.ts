import type { SensorStatus } from "../../types/monitoring";

export type CreateSensorRequest = {
  sensor_id: string;
  description: string;
  floor: number;
  gateway_id: string;
  x: number;
  y: number;
};

export type SensorItemResponse = {
  id: number;
  sensor_id: string;
  description: string;
  floor_id: number;
  gateway_id?: string;
  name?: string;
  x: number;
  y: number;
  status: SensorStatus | null;
  temperature?: number | string | null;
  last_heartbeat?: string | null;
  updated_at?: string;
  created_at?: string;
};

export type SensorStatusSearchParams = {
  floor_id?: number;
  status?: SensorStatus;
  desc?: string;
};

export type SensorStatusSearchItemResponse = {
  sensor_id: string;
  description: string;
  status: SensorStatus;
  temperature: string;
  last_heartbeat: string;
};

export type SensorDetectSearchParams = {
  floor_id?: number | string;
  detected_at?: string;
  desc?: string;
};

export type SensorDetectItemResponse = {
  sensor_id: string;
  description: string;
  floor_id: number;
  floor: string;
  flame: boolean;
  temperature: number | string;
  detected_at: string;
};

export type RenameSensorResponse = {
  name: string;
};

export type UpdateSensorPositionResponse = {
  id: number;
  x: number;
  y: number;
};

export type DeleteSensorResponse = {
  message: string;
};
