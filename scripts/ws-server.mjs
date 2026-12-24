import http from "node:http";
import crypto from "node:crypto";

const PORT = Number(process.env.WS_PORT || 8080);
const clients = new Set();

function encodeFrame(text) {
  const payload = Buffer.from(text, "utf8");
  const length = payload.length;
  if (length < 126) {
    return Buffer.concat([Buffer.from([0x81, length]), payload]);
  }
  const header = Buffer.alloc(4);
  header[0] = 0x81;
  header[1] = 126;
  header.writeUInt16BE(length, 2);
  return Buffer.concat([header, payload]);
}

const server = http.createServer((_req, res) => {
  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ status: "ok", service: "rynetic-telemetry-ws" }));
});

server.on("upgrade", (req, socket) => {
  const key = req.headers["sec-websocket-key"];
  if (!key) {
    socket.destroy();
    return;
  }

  const acceptKey = crypto
    .createHash("sha1")
    .update(`${key}258EAFA5-E914-47DA-95CA-C5AB0DC85B11`)
    .digest("base64");

  socket.write(
    [
      "HTTP/1.1 101 Switching Protocols",
      "Upgrade: websocket",
      "Connection: Upgrade",
      `Sec-WebSocket-Accept: ${acceptKey}`,
      "",
      "",
    ].join("\r\n")
  );

  clients.add(socket);

  const sendSnapshot = () => {
    if (socket.destroyed) return;
    const payload = JSON.stringify({
      uptime: "99.99%",
      latencyMs: 11 + Math.floor(Math.random() * 8),
      activeNodes: 12,
      timestamp: new Date().toLocaleTimeString(),
    });
    socket.write(encodeFrame(payload));
  };

  sendSnapshot();

  socket.on("close", () => clients.delete(socket));
  socket.on("error", () => clients.delete(socket));
});

setInterval(() => {
  if (clients.size === 0) return;
  const frame = encodeFrame(
    JSON.stringify({
      uptime: "99.99%",
      latencyMs: 11 + Math.floor(Math.random() * 8),
      activeNodes: 12,
      timestamp: new Date().toLocaleTimeString(),
    })
  );
  for (const client of clients) {
    if (!client.destroyed) client.write(frame);
  }
}, 1500);

server.listen(PORT, () => {
  console.log(`Rynetic telemetry WebSocket server listening on ws://localhost:${PORT}`);
});
