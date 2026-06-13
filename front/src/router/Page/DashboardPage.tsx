import MapViewport from "../../components/map/MapViewport";
import useMonitoring from "../../hooks/useMonitoring";

export default function DashboardPage() {
  const { selectedFloorId } = useMonitoring();

  return <MapViewport key={selectedFloorId} />;
}
