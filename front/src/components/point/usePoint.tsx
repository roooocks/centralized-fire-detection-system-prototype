import { useState } from "react";

type Point = {
  id: number;
  x: number;
  y: number;
};

export default function usePoint() {
  const [points, setPoints] = useState<Point[]>([]);

  const print = (x: number, y: number) => {
    setPoints((prev) => [...prev, { id: Date.now(), x, y }]);
  };

  return { points, print };
}
