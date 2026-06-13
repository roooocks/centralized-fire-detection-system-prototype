import { apiClient } from "../http/apiClient";
import type {
  CreateSensorRequest,
  DeleteSensorResponse,
  RenameSensorResponse,
  SensorDetectItemResponse,
  SensorDetectSearchParams,
  SensorItemResponse,
  SensorStatusSearchItemResponse,
  SensorStatusSearchParams,
  UpdateSensorPositionResponse,
} from "./sensor.types";

export async function createSensor(request: CreateSensorRequest) {
  const response = await apiClient.post<SensorItemResponse>("/sensor", request);
  return response.data;
}

export async function searchSensorStatuses(params: SensorStatusSearchParams) {
  const response = await apiClient.get<SensorStatusSearchItemResponse[]>("/sensor/search", {
    params,
  });
  return response.data;
}

export async function searchSensorDetects(params: SensorDetectSearchParams) {
  const response = await apiClient.get<SensorDetectItemResponse[]>("/sensor/detect", {
    params,
  });
  return response.data;
}

export async function getSensorsByFloor(floorId: number) {
  const response = await apiClient.get<SensorItemResponse[]>(`/sensor/${floorId}`);
  return response.data;
}

export async function renameSensor(sensorId: number, name: string) {
  const response = await apiClient.put<RenameSensorResponse>(`/sensor/${sensorId}`, undefined, {
    params: { name },
  });
  return response.data;
}

export async function updateSensorPosition(sensorId: number, x: number, y: number) {
  const response = await apiClient.patch<UpdateSensorPositionResponse>(
    `/sensor/${sensorId}/position`,
    undefined,
    {
      params: { x, y },
    },
  );
  return response.data;
}

export async function deleteSensor(sensorId: number) {
  const response = await apiClient.delete<DeleteSensorResponse>(`/sensor/${sensorId}`);
  return response.data;
}
