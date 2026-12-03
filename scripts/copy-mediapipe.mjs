// Copia o wasm do MediaPipe para public/mediapipe/wasm (mesmo domínio; nada de CDN externo).
import { cpSync, existsSync, mkdirSync } from "node:fs";

const from = "node_modules/@mediapipe/tasks-vision/wasm";
const to = "public/mediapipe/wasm";
if (!existsSync(from)) {
  console.warn("copy-mediapipe: @mediapipe/tasks-vision não instalado, pulando.");
  process.exit(0);
}
mkdirSync(to, { recursive: true });
cpSync(from, to, { recursive: true });
