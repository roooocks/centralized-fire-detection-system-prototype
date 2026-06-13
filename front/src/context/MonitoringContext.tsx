import { useCallback, useEffect, useState, type ReactNode } from "react";
import {
  createFloor as requestCreateFloor,
  createSensor as requestCreateSensor,
  deleteSensor as requestDeleteSensor,
  deleteFloor as requestDeleteFloor,
  getFloors as requestGetFloors,
  getMe,
  getSensorsByFloor as requestGetSensorsByFloor,
  login as requestLogin,
  logout as requestLogout,
  renameSensor as requestRenameSensor,
  renameFloor as requestRenameFloor,
  updateSensorPosition as requestUpdateSensorPosition,
  updateFloorImage as requestUpdateFloorImage,
  updateFloorOrder as requestUpdateFloorOrder,
} from "../api";
import type { FloorItemResponse, SensorItemResponse } from "../api";
import type { FireAlertSocketPayload } from "../api/socket/socket.types";
import { buildingName, fireEvents } from "../data/mockMonitoringData";
import type { FireEvent, Floor, Sensor, SensorStatus, User } from "../types/monitoring";
import {
  MonitoringContext,
  type CreateFloorPayload,
  type CreateSensorPayload,
  type DeleteFloorPayload,
  type MoveFloorPayload,
  type RenameFloorPayload,
} from "./MonitoringStore";

function sortFloors(items: Floor[]) {
  return [...items].sort((left, right) => left.orderIndex - right.orderIndex);
}

function normalizeOrder(items: Floor[]) {
  return items.map((floor, index) => ({
    ...floor,
    orderIndex: index + 1,
  }));
}

function mapFloorResponseToFloor(response: FloorItemResponse): Floor {
  return {
    id: response.id,
    name: response.name,
    orderIndex: response.order_index,
    image: response.image,
    zones: [],
  };
}

function normalizeTemperature(temperature: number | string | null | undefined) {
  if (temperature === null || temperature === undefined) {
    return null;
  }

  const value = typeof temperature === "number" ? temperature : Number(temperature);
  return Number.isFinite(value) ? value : null;
}

function normalizeSensorStatus(status: string | null | undefined): SensorStatus {
  if (status === "disconnect" || status === "active" || status === "suspect" || status === "alert") {
    return status;
  }

  return "disconnect";
}

function normalizeSensorId(sensorId: string) {
  return sensorId.trim().toLowerCase();
}

function mapSensorResponseToSensor(response: SensorItemResponse): Sensor {
  return {
    id: response.id,
    sensorId: response.sensor_id,
    description: response.description,
    floorId: response.floor_id,
    gatewayId: response.gateway_id ?? "-",
    status: normalizeSensorStatus(response.status),
    x: Math.max(0, Math.min(100, response.x)),
    y: Math.max(0, Math.min(100, response.y)),
    lastHeartbeat: response.last_heartbeat ?? response.updated_at ?? response.created_at ?? "수신 전",
    temperature: normalizeTemperature(response.temperature),
  };
}

function clampSensorPosition(x: number, y: number) {
  return {
    x: Math.max(5, Math.min(95, x)),
    y: Math.max(8, Math.min(92, y)),
  };
}

function normalizeSensorPositionForApi(x: number, y: number) {
  const position = clampSensorPosition(x, y);

  return {
    x: Math.round(position.x),
    y: Math.round(position.y),
  };
}

export function MonitoringProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthChecking, setIsAuthChecking] = useState(true);
  const [selectedFloorId, setSelectedFloorId] = useState(0);
  const [sensorItems, setSensorItems] = useState<Sensor[]>([]);
  const [eventItems] = useState<FireEvent[]>(fireEvents);
  const [floorItems, setFloorItems] = useState<Floor[]>([]);
  const [latestFireAlert, setLatestFireAlert] = useState<FireAlertSocketPayload | null>(null);
  const [latestFireAlerts, setLatestFireAlerts] = useState<FireAlertSocketPayload[]>([]);
  const [latestAlertSensor, setLatestAlertSensor] = useState<Sensor | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadFloors() {
      try {
        const response = await requestGetFloors();
        const nextFloors = sortFloors(response.map(mapFloorResponseToFloor));

        if (!isMounted) {
          return;
        }

        setFloorItems(nextFloors);
        setSelectedFloorId((currentFloorId) =>
          nextFloors.some((floor) => floor.id === currentFloorId)
            ? currentFloorId
            : nextFloors[0]?.id ?? 0,
        );
      } catch {
        if (isMounted) {
          setFloorItems([]);
          setSelectedFloorId(0);
        }
      }
    }

    void loadFloors();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function loadSensorsByFloor() {
      if (selectedFloorId === 0) {
        setSensorItems([]);
        return;
      }

      try {
        const response = await requestGetSensorsByFloor(selectedFloorId);

        if (isMounted) {
          const nextSensors = response.map(mapSensorResponseToSensor);
          const alertSensor = nextSensors.find((sensor) => sensor.status === "alert");

          setSensorItems(nextSensors);
          setLatestAlertSensor(alertSensor ?? null);

        }
      } catch {
        if (isMounted) {
          setSensorItems([]);
          setLatestAlertSensor(null);
        }
      }
    }

    void loadSensorsByFloor();

    return () => {
      isMounted = false;
    };
  }, [selectedFloorId]);

  useEffect(() => {
    let isMounted = true;

    async function checkAuthSession() {
      try {
        const response = await getMe();

        if (isMounted) {
          setUser(response.user);
        }
      } catch {
        if (isMounted) {
          setUser(null);
        }
      } finally {
        if (isMounted) {
          setIsAuthChecking(false);
        }
      }
    }

    void checkAuthSession();

    return () => {
      isMounted = false;
    };
  }, []);

  const login = async (userId: string, password: string) => {
    if (!userId.trim() || !password.trim()) {
      return false;
    }

    try {
      const response = await requestLogin({
        id: userId.trim(),
        password,
      });

      setUser(response.user);
      return true;
    } catch {
      setUser(null);
      return false;
    }
  };

  const logout = async () => {
    try {
      await requestLogout();
    } finally {
      setUser(null);
    }
  };

  const selectFloor = (floorId: number) => {
    setSelectedFloorId(floorId);
  };

  const updateSensorPosition = (sensorId: number, x: number, y: number) => {
    const position = clampSensorPosition(x, y);

    setSensorItems((current) =>
      current.map((sensor) =>
        sensor.id === sensorId
          ? { ...sensor, x: position.x, y: position.y }
          : sensor,
      ),
    );
  };

  const saveSensorPosition = async (sensorId: number, x: number, y: number) => {
    const previousSensor = sensorItems.find((sensor) => sensor.id === sensorId);
    const position = normalizeSensorPositionForApi(x, y);

    if (!previousSensor) {
      return false;
    }

    setSensorItems((current) =>
      current.map((sensor) =>
        sensor.id === sensorId ? { ...sensor, x: position.x, y: position.y } : sensor,
      ),
    );

    try {
      const response = await requestUpdateSensorPosition(sensorId, position.x, position.y);

      setSensorItems((current) =>
        current.map((sensor) =>
          sensor.id === sensorId ? { ...sensor, x: response.x, y: response.y } : sensor,
        ),
      );

      return true;
    } catch {
      setSensorItems((current) =>
        current.map((sensor) => (sensor.id === sensorId ? previousSensor : sensor)),
      );
      return false;
    }
  };

  const updateSensorDescription = async (sensorId: number, description: string) => {
    const trimmedDescription = description.trim();
    const previousSensor = sensorItems.find((sensor) => sensor.id === sensorId);

    if (!previousSensor || !trimmedDescription) {
      return false;
    }

    setSensorItems((current) =>
      current.map((sensor) =>
        sensor.id === sensorId ? { ...sensor, description: trimmedDescription } : sensor,
      ),
    );

    try {
      const response = await requestRenameSensor(sensorId, trimmedDescription);

      setSensorItems((current) =>
        current.map((sensor) =>
          sensor.id === sensorId ? { ...sensor, description: response.name } : sensor,
        ),
      );

      return true;
    } catch {
      setSensorItems((current) =>
        current.map((sensor) => (sensor.id === sensorId ? previousSensor : sensor)),
      );
      return false;
    }
  };

  const removeSensor = async (sensorId: number) => {
    const previousSensors = sensorItems;
    const targetSensor = previousSensors.find((sensor) => sensor.id === sensorId);

    if (!targetSensor) {
      return false;
    }

    setSensorItems((current) => current.filter((sensor) => sensor.id !== sensorId));

    try {
      await requestDeleteSensor(sensorId);
      return true;
    } catch {
      setSensorItems(previousSensors);
      return false;
    }
  };

  const createSensor = async ({
    sensorId,
    description,
    floorId,
    gatewayId,
    x,
    y,
  }: CreateSensorPayload) => {
    const trimmedSensorId = sensorId?.trim();
    const trimmedDescription = description.trim();

    if (!trimmedSensorId || !trimmedDescription) {
      return null;
    }

    try {
      const response = await requestCreateSensor({
        sensor_id: trimmedSensorId,
        description: trimmedDescription,
        floor: floorId,
        gateway_id: gatewayId?.trim() || "gateway-new",
        ...normalizeSensorPositionForApi(x, y),
      });
      const createdSensor = mapSensorResponseToSensor(response);

      setSensorItems((current) => {
        const existingSensor = current.find((sensor) => sensor.id === createdSensor.id);

        if (existingSensor) {
          return current.map((sensor) => (sensor.id === createdSensor.id ? createdSensor : sensor));
        }

        return [...current, createdSensor];
      });

      return createdSensor;
    } catch {
      return null;
    }
  };

  const createFloor = async ({ name }: CreateFloorPayload) => {
    const trimmedName = name.trim();

    if (!trimmedName) {
      return false;
    }

    try {
      const response = await requestCreateFloor({ name: trimmedName });
      const createdFloor = mapFloorResponseToFloor(response);

      setFloorItems((current) => sortFloors([...current, createdFloor]));
      setSelectedFloorId(createdFloor.id);
      return true;
    } catch {
      return false;
    }
  };

  const renameFloor = async ({ floorId, name }: RenameFloorPayload) => {
    const trimmedName = name.trim();

    if (!trimmedName) {
      return false;
    }

    const previousFloors = floorItems;

    setFloorItems((current) =>
      current.map((floor) => (floor.id === floorId ? { ...floor, name: trimmedName } : floor)),
    );

    try {
      await requestRenameFloor(floorId, trimmedName);
      return true;
    } catch {
      setFloorItems(previousFloors);
      return false;
    }
  };

  const moveFloor = async ({ floorId, direction }: MoveFloorPayload) => {
    const previousFloors = floorItems;
    const ordered = sortFloors(previousFloors);
    const index = ordered.findIndex((floor) => floor.id === floorId);

    if (index === -1) {
      return false;
    }

    const targetIndex = direction === "up" ? index - 1 : index + 1;

    if (targetIndex < 0 || targetIndex >= ordered.length) {
      return false;
    }

    const next = [...ordered];
    const [moved] = next.splice(index, 1);
    next.splice(targetIndex, 0, moved);

    const nextFloors = normalizeOrder(next);

    setFloorItems(nextFloors);

    try {
      await requestUpdateFloorOrder(
        nextFloors.map((floor) => ({
          id: floor.id,
          order_index: floor.orderIndex,
        })),
      );
      return true;
    } catch {
      setFloorItems(previousFloors);
      return false;
    }
  };

  const deleteFloor = async ({ floorId }: DeleteFloorPayload) => {
    if (floorItems.length <= 1) {
      return false;
    }

    const ordered = sortFloors(floorItems);
    const deletedIndex = ordered.findIndex((floor) => floor.id === floorId);

    if (deletedIndex === -1) {
      return false;
    }

    const previousFloors = floorItems;
    const previousSensors = sensorItems;
    const previousSelectedFloorId = selectedFloorId;
    const nextFloors = normalizeOrder(ordered.filter((floor) => floor.id !== floorId));
    const fallbackFloor =
      nextFloors[deletedIndex] ?? nextFloors[deletedIndex - 1] ?? nextFloors[0] ?? null;

    setFloorItems(nextFloors);
    setSensorItems((current) => current.filter((sensor) => sensor.floorId !== floorId));

    if (selectedFloorId === floorId && fallbackFloor) {
      setSelectedFloorId(fallbackFloor.id);
    }

    try {
      await requestDeleteFloor(floorId);
      return true;
    } catch {
      setFloorItems(previousFloors);
      setSensorItems(previousSensors);
      setSelectedFloorId(previousSelectedFloorId);
      return false;
    }
  };

  const setFloorImage = async (floorId: number, image: File, previewImage?: string) => {
    const previousFloors = floorItems;

    setFloorItems((current) =>
      current.map((floor) =>
        floor.id === floorId ? { ...floor, image: previewImage ?? floor.image } : floor,
      ),
    );

    try {
      const response = await requestUpdateFloorImage(floorId, image);
      const uploadedImage = `${response.image}?v=${Date.now()}`;

      setFloorItems((current) =>
        current.map((floor) =>
          floor.id === floorId ? { ...floor, image: uploadedImage } : floor,
        ),
      );

      return true;
    } catch {
      setFloorItems(previousFloors);
      return false;
    }
  };

  const applyFireAlert = useCallback((payload: FireAlertSocketPayload) => {
    setLatestFireAlert(payload);
    setLatestFireAlerts((current) => {
      const payloadSensorId = normalizeSensorId(payload.sensorId);
      const existingAlert = current.find(
        (alert) => normalizeSensorId(alert.sensorId) === payloadSensorId,
      );

      if (existingAlert) {
        return current.map((alert) =>
          normalizeSensorId(alert.sensorId) === payloadSensorId ? payload : alert,
        );
      }

      return [payload, ...current];
    });
    setSensorItems((current) => {
      let updatedAlertSensor: Sensor | null = null;
      const payloadSensorId = normalizeSensorId(payload.sensorId);
      const nextSensors = current.map((sensor) => {
        if (normalizeSensorId(sensor.sensorId) !== payloadSensorId) {
          return sensor;
        }

        updatedAlertSensor = {
          ...sensor,
          gatewayId: payload.gatewayId,
          status: normalizeSensorStatus(payload.status),
          temperature: normalizeTemperature(payload.temperature),
          detectedAt: payload.heartbeatAt,
          lastHeartbeat: payload.receivedAt,
        };

        return updatedAlertSensor;
      });

      if (updatedAlertSensor) {
        setLatestAlertSensor(updatedAlertSensor);
      }

      return nextSensors;
    });
  }, []);

  const getStatusCount = useCallback(
    (status: Sensor["status"]) => sensorItems.filter((sensor) => sensor.status === status).length,
    [sensorItems],
  );

  const value = {
    buildingName,
    isAuthChecking,
    isAuthenticated: user !== null,
    user,
    selectedFloorId,
    floors: floorItems,
    sensors: sensorItems,
    events: eventItems,
    latestFireAlert,
    latestFireAlerts,
    latestAlertSensor,
    login,
    logout,
    selectFloor,
    updateSensorPosition,
    saveSensorPosition,
    updateSensorDescription,
    removeSensor,
    createSensor,
    createFloor,
    renameFloor,
    moveFloor,
    deleteFloor,
    setFloorImage,
    applyFireAlert,
    getStatusCount,
  };

  return <MonitoringContext.Provider value={value}>{children}</MonitoringContext.Provider>;
}
