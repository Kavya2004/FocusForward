import { io } from "socket.io-client";

const URL = "http://localhost:8000";

export const socket = io(URL, {
  autoConnect: false,
});

export function connectSocket() {
  if (!socket.connected) socket.connect();
}

export function disconnectSocket() {
  if (socket.connected) socket.disconnect();
}
