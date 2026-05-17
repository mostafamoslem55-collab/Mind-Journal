import { createServer } from "http";
import { WebSocketServer, WebSocket } from "ws";
import app from "./app";
import { logger } from "./lib/logger";

const rawPort = process.env["PORT"];

if (!rawPort) {
  throw new Error("PORT environment variable is required but was not provided.");
}

const port = Number(rawPort);
if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

const server = createServer(app);

// WebSocket signaling server for WebRTC video calls
// Rooms are keyed by bookingId; each participant joins with ?room=<bookingId>
const wss = new WebSocketServer({ server, path: "/api/ws" });
const rooms = new Map<string, Set<WebSocket>>();

wss.on("connection", (ws, req) => {
  const url = new URL(req.url ?? "/", `http://localhost`);
  const room = url.searchParams.get("room");
  if (!room) { ws.close(); return; }

  if (!rooms.has(room)) rooms.set(room, new Set());
  rooms.get(room)!.add(ws);

  ws.on("message", (data) => {
    const peers = rooms.get(room);
    if (!peers) return;
    peers.forEach((peer) => {
      if (peer !== ws && peer.readyState === WebSocket.OPEN) {
        peer.send(data);
      }
    });
  });

  ws.on("close", () => {
    rooms.get(room)?.delete(ws);
    if (rooms.get(room)?.size === 0) rooms.delete(room);
  });

  ws.on("error", () => {
    rooms.get(room)?.delete(ws);
  });
});

server.listen(port, (err?: Error) => {
  if (err) {
    logger.error({ err }, "Error listening on port");
    process.exit(1);
  }
  logger.info({ port }, "Server listening");
});
