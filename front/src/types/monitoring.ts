export type SensorStatus = "disconnect" | "active" | "suspect" | "alert";

export type RoomZone = {
  id: number;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
};

export type Floor = {
  id: number;
  name: string;
  orderIndex: number;
  image?: string | null;
  zones: RoomZone[];
};

export type Sensor = {
  id: number;
  sensorId: string;
  description: string;
  floorId: number;
  gatewayId: string;
  status: SensorStatus;
  x: number;
  y: number;
  lastHeartbeat: string;
  temperature?: number | null;
  detectedAt?: string;
};

export type FireEvent = {
  id: number | string;
  sensorId: string;
  description: string;
  floorId: number;
  floorName: string;
  flame: boolean;
  temperature: number | string;
  detectedAt: string;
};

export type User = {
  id: number;
  userId: string;
};
