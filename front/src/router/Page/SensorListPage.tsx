import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import SensorStatusCard from "../../components/list/SensorStatusCard";
import useMonitoring from "../../hooks/useMonitoring";

export default function SensorListPage() {
  const { floors, selectedFloorId, selectFloor, sensors } = useMonitoring();
  const [statusFilter, setStatusFilter] = useState("all");
  const [keyword, setKeyword] = useState("");

  const filteredSensors = useMemo(
    () =>
      sensors.filter((sensor) => {
        const matchFloor = sensor.floorId === selectedFloorId;
        const matchStatus = statusFilter === "all" || sensor.status === statusFilter;
        const lowerKeyword = keyword.trim().toLowerCase();
        const matchKeyword =
          lowerKeyword.length === 0 ||
          sensor.sensorId.toLowerCase().includes(lowerKeyword) ||
          sensor.description.toLowerCase().includes(lowerKeyword);

        return matchFloor && matchStatus && matchKeyword;
      }),
    [keyword, selectedFloorId, sensors, statusFilter],
  );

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

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="border border-[var(--line)] bg-[var(--panel-2)] px-3 py-3 text-sm text-[var(--text-main)] outline-none focus:border-[var(--accent)]"
          >
            <option value="all">전체 상태</option>
            <option value="disconnect">오프라인</option>
            <option value="active">정상</option>
            <option value="suspect">주의</option>
            <option value="alert">화재</option>
          </select>

          <label className="flex items-center border border-[var(--line)] bg-[var(--panel-2)] px-3">
            <input
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              placeholder="층, 감지기 ID, 위치명으로 검색"
              className="h-full flex-1 bg-transparent text-sm text-[var(--text-main)] outline-none placeholder:text-[var(--text-dim)]"
            />
            <Search className="h-5 w-5 text-[var(--text-dim)]" />
          </label>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {filteredSensors.map((sensor) => (
          <SensorStatusCard key={sensor.id} sensor={sensor} />
        ))}
      </div>
    </section>
  );
}
