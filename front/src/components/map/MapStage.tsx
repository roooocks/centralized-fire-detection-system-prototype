import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import SensorMarker from "./SensorMarker";
import FloorPlanImage from "./FloorPlanImage";
import type { Sensor } from "../../types/monitoring";

type MapStageProps = {
  floorName: string;
  imageSrc: string | null | undefined;
  sensors: Sensor[];
  selectedSensorId: number | null;
  isEditMode: boolean;
  isAuthenticated: boolean;
  draggingSensorId: number | null;
  onSelectSensor: (sensorId: number) => void;
  onMarkerPointerDown: (event: ReactPointerEvent<HTMLButtonElement>, sensorId: number) => void;
  onDragToPercent: (sensorId: number, x: number, y: number) => void;
  onDragEnd: () => void;
  onStageClick: (x: number, y: number) => void;
};

type Size = {
  width: number;
  height: number;
};

type Rect = {
  left: number;
  top: number;
  width: number;
  height: number;
};

const emptyRect: Rect = {
  left: 0,
  top: 0,
  width: 0,
  height: 0,
};

export default function MapStage({
  floorName,
  imageSrc,
  sensors,
  selectedSensorId,
  isEditMode,
  isAuthenticated,
  draggingSensorId,
  onSelectSensor,
  onMarkerPointerDown,
  onDragToPercent,
  onDragEnd,
  onStageClick,
}: MapStageProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [containerSize, setContainerSize] = useState<Size>({ width: 0, height: 0 });
  const [imageSize, setImageSize] = useState<Size>({ width: 1600, height: 1000 });

  useEffect(() => {
    if (!stageRef.current) {
      return;
    }

    const element = stageRef.current;
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      setContainerSize({
        width: entry.contentRect.width,
        height: entry.contentRect.height,
      });
    });

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const imageRect = useMemo<Rect>(() => {
    if (containerSize.width === 0 || containerSize.height === 0 || imageSize.width === 0 || imageSize.height === 0) {
      return emptyRect;
    }

    const containerRatio = containerSize.width / containerSize.height;
    const imageRatio = imageSize.width / imageSize.height;

    if (containerRatio > imageRatio) {
      const height = containerSize.height;
      const width = height * imageRatio;

      return {
        left: (containerSize.width - width) / 2,
        top: 0,
        width,
        height,
      };
    }

    const width = containerSize.width;
    const height = width / imageRatio;

    return {
      left: 0,
      top: (containerSize.height - height) / 2,
      width,
      height,
    };
  }, [containerSize, imageSize]);

  const toPercent = useCallback(
    (clientX: number, clientY: number) => {
      if (!stageRef.current || imageRect.width === 0 || imageRect.height === 0) {
        return null;
      }

      const stageBounds = stageRef.current.getBoundingClientRect();
      const x = ((clientX - stageBounds.left - imageRect.left) / imageRect.width) * 100;
      const y = ((clientY - stageBounds.top - imageRect.top) / imageRect.height) * 100;

      return {
        x: Math.max(0, Math.min(100, x)),
        y: Math.max(0, Math.min(100, y)),
      };
    },
    [imageRect.height, imageRect.left, imageRect.top, imageRect.width],
  );

  useEffect(() => {
    if (draggingSensorId === null) {
      return;
    }

    const handlePointerMove = (event: PointerEvent) => {
      const percent = toPercent(event.clientX, event.clientY);

      if (!percent) {
        return;
      }

      onDragToPercent(draggingSensorId, percent.x, percent.y);
    };

    const handlePointerUp = () => {
      onDragEnd();
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };
  }, [draggingSensorId, onDragEnd, onDragToPercent, toPercent]);

  return (
    <div
      ref={stageRef}
      className="monitor-grid relative h-full min-h-[620px] overflow-hidden border border-[var(--line-strong)] bg-[var(--map-bg)]"
    >
      <FloorPlanImage floorName={floorName} imageSrc={imageSrc} onLoad={setImageSize} />

      <div
        className="absolute border border-[rgba(73,87,101,0.45)]"
        style={{
          left: imageRect.left,
          top: imageRect.top,
          width: imageRect.width,
          height: imageRect.height,
        }}
      >
        <div
          className="relative h-full w-full"
          onClick={(event) => {
            if (!isAuthenticated || !isEditMode) {
              return;
            }

            if ((event.target as HTMLElement).dataset.marker === "sensor-marker") {
              return;
            }

            const percent = toPercent(event.clientX, event.clientY);

            if (!percent) {
              return;
            }

            onStageClick(percent.x, percent.y);
          }}
        >
          {sensors.map((sensor) => (
            <SensorMarker
              key={sensor.id}
              sensor={sensor}
              selected={sensor.id === selectedSensorId}
              draggable={isAuthenticated && isEditMode}
              onSelect={onSelectSensor}
              onPointerDown={onMarkerPointerDown}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
