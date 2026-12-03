// Análise do rosto no navegador (MediaPipe FaceDetector). A imagem nunca sai do aparelho:
// wasm e modelo são servidos do mesmo domínio, em /mediapipe.
import { LIMITS, luminanceBalance, type Box, type FaceAnalysis, type Point } from "./photo-quality";
import { loadImage } from "./photo-print";

type Detector = {
  detect: (image: HTMLCanvasElement) => {
    detections: {
      boundingBox?: { originX: number; originY: number; width: number; height: number };
      keypoints: { x: number; y: number }[];
    }[];
  };
};

let detectorPromise: Promise<Detector> | undefined;

function getDetector(): Promise<Detector> {
  detectorPromise ??= (async () => {
    const { FaceDetector, FilesetResolver } = await import("@mediapipe/tasks-vision");
    const vision = await FilesetResolver.forVisionTasks("/mediapipe/wasm");
    return (await FaceDetector.createFromOptions(vision, {
      baseOptions: { modelAssetPath: "/mediapipe/blaze_face_short_range.tflite" },
      runningMode: "IMAGE",
    })) as unknown as Detector;
  })().catch((error) => {
    detectorPromise = undefined;
    throw error;
  });
  return detectorPromise;
}

const MAX_SIDE = 1024;

async function toCanvas(source: string) {
  const image = await loadImage(source);
  const scale = Math.min(1, MAX_SIDE / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("Seu navegador não conseguiu analisar a foto.");
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return { canvas, context };
}

/** Retorna null quando não há rosto; lança erro quando o detector não pôde ser carregado. */
export async function analyzeFace(source: string): Promise<FaceAnalysis | null> {
  const [detector, { canvas, context }] = await Promise.all([getDetector(), toCanvas(source)]);
  const [face] = detector.detect(canvas).detections;
  if (!face?.boundingBox || face.keypoints.length < 3) return null;
  const { originX, originY, width, height } = face.boundingBox;
  const box: Box = {
    x: originX / canvas.width,
    y: originY / canvas.height,
    width: width / canvas.width,
    height: height / canvas.height,
  };
  // BlazeFace: olho direito, olho esquerdo, ponta do nariz (coordenadas já normalizadas).
  const [eyeA, eyeB, nose] = face.keypoints as [Point, Point, Point];
  const eyes: [Point, Point] = eyeA.x <= eyeB.x ? [eyeA, eyeB] : [eyeB, eyeA];
  const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
  const { left, right } = luminanceBalance(pixels.data, canvas.width, canvas.height, box);
  return { box, eyes, nose, leftLuma: left, rightLuma: right };
}

/** Altura estimada da cabeça (com cabelo) e largura do rosto em mm numa foto já recortada. */
export async function measureFaceMm(source: string, widthMm: number, heightMm: number) {
  const analysis = await analyzeFace(source);
  if (!analysis) return null;
  return {
    faceWidthMm: analysis.box.width * widthMm,
    headHeightMm: analysis.box.height * LIMITS.headToFaceBox * heightMm,
  };
}
