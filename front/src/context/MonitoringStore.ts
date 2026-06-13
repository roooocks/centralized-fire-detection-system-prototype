import { createContext } from "react";
import type { FireAlertSocketPayload } from "../api/socket/socket.types";
import type { FireEvent, Floor, Sensor, SensorStatus, User } from "../types/monitoring";

export type CreateSensorPayload = {
  sensorId?: string;
  description: string;
  floorId: number;
  gatewayId?: string;
  x: number;
  y: number;
};

export type CreateFloorPayload = {
  name: string;
};

export type RenameFloorPayload = {
  floorId: number;
  name: string;
};

export type MoveFloorPayload = {
  floorId: number;
  direction: "up" | "down";
};

export type DeleteFloorPayload = {
  floorId: number;
};

export type MonitoringContextValue = {
  buildingName: string;
  isAuthChecking: boolean;
  isAuthenticated: boolean;
  user: User | null;
  selectedFloorId: number;
  floors: Floor[];
  sensors: Sensor[];
  events: FireEvent[];
  latestFireAlert: FireAlertSocketPayload | null;
  latestFireAlerts: FireAlertSocketPayload[];
  latestAlertSensor: Sensor | null;
  login: (userId: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  selectFloor: (floorId: number) => void;
  updateSensorPosition: (sensorId: number, x: number, y: number) => void;
  saveSensorPosition: (sensorId: number, x: number, y: number) => Promise<boolean>;
  updateSensorDescription: (sensorId: number, description: string) => Promise<boolean>;
  removeSensor: (sensorId: number) => Promise<boolean>;
  createSensor: (payload: CreateSensorPayload) => Promise<Sensor | null>;
  createFloor: (payload: CreateFloorPayload) => Promise<boolean>;
  renameFloor: (payload: RenameFloorPayload) => Promise<boolean>;
  moveFloor: (payload: MoveFloorPayload) => Promise<boolean>;
  deleteFloor: (payload: DeleteFloorPayload) => Promise<boolean>;
  setFloorImage: (floorId: number, image: File, previewImage?: string) => Promise<boolean>;
  applyFireAlert: (payload: FireAlertSocketPayload) => void;
  getStatusCount: (status: SensorStatus) => number;
};

export const MonitoringContext = createContext<MonitoringContextValue | null>(null);
