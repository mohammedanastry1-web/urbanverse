import { io, Socket } from "socket.io-client";

let socket: Socket | undefined;

export function getSocket(accessToken: string): Socket {
  const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

  if (socket && socket.connected) return socket;

  socket = io(API_URL, {
    path: "/socket.io",
    auth: { token: accessToken },
    transports: ["websocket"],
    autoConnect: true,
  });

  return socket;
}

export function disconnectSocket(): void {
  socket?.disconnect();
  socket = undefined;
}
