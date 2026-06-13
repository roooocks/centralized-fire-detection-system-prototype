export function formatTemperature(temperature: number | string | null | undefined) {
  if (temperature === null || temperature === undefined) {
    return "-";
  }

  const value = typeof temperature === "number" ? temperature : Number(temperature);
  return Number.isFinite(value) ? `${value.toFixed(1)}°C` : "-";
}
