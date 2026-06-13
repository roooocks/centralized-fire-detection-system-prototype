import { io } from "socket.io-client";

export function createSocketClient() {
  return io(import.meta.env.VITE_API_BASE_URL ?? "http://localhost:3000");
}
