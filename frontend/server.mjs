import express from "express";
import { createProxyMiddleware } from "http-proxy-middleware";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();

app.use(
  "/api",
  createProxyMiddleware({
    target: "http://backend:8000/api",
    changeOrigin: true,
  }),
);

const distPath = path.join(__dirname, "dist");
app.use(express.static(distPath));

app.get("*", (_, res) => {
  res.sendFile(path.join(distPath, "index.html"));
});

app.listen(80, () => {
  // 仅前端运行时日志
});
