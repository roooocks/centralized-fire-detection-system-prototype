import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { searchSensorDetects, type SensorDetectItemResponse } from "../../api";
import FireEventCard from "../../components/list/FireEventCard";
import useMonitoring from "../../hooks/useMonitoring";
import type { FireEvent } from "../../types/monitoring";

function mapDetectResponseToFireEvent(item: SensorDetectItemResponse, index: number): FireEvent {
  return {
    id: `${item.sensor_id}-${item.detected_at}-${index}`,
    sensorId: item.sensor_id,
    description: item.description,
    floorId: item.floor_id,
    floorName: item.floor,
    flame: item.flame,
    temperature: item.temperature,
    detectedAt: item.detected_at,
  };
}

export default function FireEventPage() {
  const { floors, selectedFloorId, selectFloor } = useMonitoring();
  const [dateFilter, setDateFilter] = useState("2026-05-11");
  const [keyword, setKeyword] = useState("");
  const [events, setEvents] = useState<FireEvent[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const selectedFloor = floors.find((floor) => floor.id === selectedFloorId);

  useEffect(() => {
    let isMounted = true;

    async function loadFireEvents() {
      if (selectedFloorId === 0 && !dateFilter && !keyword.trim()) {
        setEvents([]);
        return;
      }

      setIsLoading(true);
      setErrorMessage("");

      try {
        const response = await searchSensorDetects({
          floor_id: selectedFloor?.name,
          detected_at: dateFilter || undefined,
          desc: keyword.trim() || undefined,
        });

        if (isMounted) {
          setEvents(response.map(mapDetectResponseToFireEvent));
        }
      } catch {
        if (isMounted) {
          setEvents([]);
          setErrorMessage("화재 기록을 불러오지 못했습니다.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void loadFireEvents();

    return () => {
      isMounted = false;
    };
  }, [dateFilter, keyword, selectedFloor?.name, selectedFloorId]);

  return (
    <section className="space-y-5">
      <div className="border border-[var(--line-strong)] bg-[var(--panel)] px-5 py-5">
        <div className="grid grid-cols-[180px_180px_minmax(0,1fr)] gap-4">
          <select
            value={selectedFloorId}
            onChange={(event) => selectFloor(Number(event.target.value))}
            className="border border-[var(--line)] bg-[var(--panel-2)] px-3 py-3 text-sm text-[var(--text-main)] outline-none focus:border-[var(--accent)]"
          >
            {floors.map((floor) => (
              <option key={floor.id} value={floor.id}>
                {floor.name}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={dateFilter}
            onChange={(event) => setDateFilter(event.target.value)}
            className="border border-[var(--line)] bg-[var(--panel-2)] px-3 py-3 text-sm text-[var(--text-main)] outline-none focus:border-[var(--accent)]"
          />

          <label className="flex items-center border border-[var(--line)] bg-[var(--panel-2)] px-3">
            <input
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              placeholder="층, 날짜, 감지기 ID로 검색"
              className="h-full flex-1 bg-transparent text-sm text-[var(--text-main)] outline-none placeholder:text-[var(--text-dim)]"
            />
            <Search className="h-5 w-5 text-[var(--text-dim)]" />
          </label>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {isLoading ? (
          <div className="col-span-2 border border-[var(--line-strong)] bg-[var(--panel)] px-4 py-6 text-sm text-[var(--text-dim)]">
            화재 기록을 불러오는 중입니다.
          </div>
        ) : null}
        {!isLoading && errorMessage ? (
          <div className="col-span-2 border border-[var(--status-alert)] bg-[rgba(225,79,61,0.12)] px-4 py-6 text-sm font-semibold text-[var(--status-alert)]">
            {errorMessage}
          </div>
        ) : null}
        {!isLoading && !errorMessage && events.length === 0 ? (
          <div className="col-span-2 border border-[var(--line-strong)] bg-[var(--panel)] px-4 py-6 text-sm text-[var(--text-dim)]">
            조회된 화재 기록이 없습니다.
          </div>
        ) : null}
        {!isLoading && !errorMessage ? events.map((event) => (
          <FireEventCard key={event.id} event={event} />
        )) : null}
      </div>
    </section>
  );
}
