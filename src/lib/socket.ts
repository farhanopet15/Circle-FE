import io  from "socket.io-client";
const URL = process.env.REACT_APP_API_BASE_URL || "http://localhost:3000";

export const socket = io(URL, {
  autoConnect: true,
  transports: ["websocket"],
});