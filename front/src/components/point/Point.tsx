export default function Point({ x, y }: { x: number; y: number }) {
  const SIZE = 40;

  return (
    <div
      className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-red-600"
        style={{
          width: SIZE,
          height: SIZE,
          left: x,
          top: y,
        }}
    />
  );
}
