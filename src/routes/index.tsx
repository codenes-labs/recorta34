import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import Cropper from "react-easy-crop";
import {
  Camera,
  Check,
  ChevronRight,
  Download,
  FileImage,
  FileText,
  ImagePlus,
  Info,
  LoaderCircle,
  LockKeyhole,
  RotateCw,
  Ruler,
  ShieldCheck,
  Upload,
  ZoomIn,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import {
  cropPhoto,
  DEFAULT_COUNT,
  DEFAULT_SIZE,
  downloadPhotoPdf,
  FILL_SHEET,
  loadImage,
  PHOTO_COUNTS,
  PHOTO_SIZES,
  photoPositions,
  PRINT,
  resolveCount,
  sheetGrid,
  type CropPixels,
  type PhotoCount,
  type PhotoSize,
} from "@/lib/photo-print";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Foto 3×4 — Prepare sua foto para impressão" },
      {
        name: "description",
        content:
          "Recorte sua foto em 3x4 e baixe um PDF A4 com medidas exatas para imprimir. Gratuito, privado e direto no navegador.",
      },
      { property: "og:title", content: "Foto 3×4 — Sua foto pronta para imprimir" },
      {
        property: "og:description",
        content:
          "Envie uma foto, ajuste o recorte 3x4 e gere sua folha A4 para impressão em tamanho real.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PhotoEditor,
});

function PhotoEditor() {
  const inputRef = useRef<HTMLInputElement>(null);
  const uploadSequence = useRef(0);
  const [image, setImage] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [pixels, setPixels] = useState<CropPixels | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [count, setCount] = useState<PhotoCount>(DEFAULT_COUNT);
  const [size, setSize] = useState<PhotoSize>(DEFAULT_SIZE);
  const capacity = sheetGrid(size).capacity;
  const total = resolveCount(count, size);
  const positions = photoPositions(count, size);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  useEffect(() => {
    if (!image || !pixels) return;
    let active = true;
    const timer = setTimeout(() => {
      cropPhoto(image, pixels, rotation, size)
        .then((result) => {
          if (active) setPreview(result);
        })
        .catch(() => {
          if (active) setError("Não foi possível preparar o recorte. Tente trocar a imagem.");
        });
    }, 120);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [image, pixels, rotation, size]);

  async function upload(file?: File) {
    if (!file) return;
    const sequence = ++uploadSequence.current;
    setError("");
    setDownloaded(false);
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Escolha uma imagem JPG, PNG ou WEBP.");
      return;
    }
    setLoading(true);
    try {
      const source = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () =>
          typeof reader.result === "string"
            ? resolve(reader.result)
            : reject(new Error("Não foi possível ler o arquivo."));
        reader.onerror = () => reject(new Error("Não foi possível ler o arquivo."));
        reader.readAsDataURL(file);
      });
      await loadImage(source);
      if (sequence !== uploadSequence.current) return;
      setPreview(null);
      setPixels(null);
      setCrop({ x: 0, y: 0 });
      setZoom(1);
      setRotation(0);
      setImage(source);
    } catch (reason) {
      if (sequence === uploadSequence.current)
        setError(reason instanceof Error ? reason.message : "Não foi possível abrir essa imagem.");
    } finally {
      if (sequence === uploadSequence.current) setLoading(false);
    }
  }

  async function download() {
    if (!image || !pixels || busy) return;
    setBusy(true);
    setError("");
    setDownloaded(false);
    try {
      const photo = await cropPhoto(image, pixels, rotation, size);
      await downloadPhotoPdf(photo, count, size);
      setDownloaded(true);
    } catch {
      setError("Não foi possível gerar o PDF. Tente novamente.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="app-shell">
      <header className="header">
        <div className="brand">
          <span className="brand-icon">
            <Camera size={20} strokeWidth={1.8} />
          </span>
          foto<span className="text-primary">3×4</span>
        </div>
        <span className="local-badge">
          <ShieldCheck size={14} /> 100% no seu navegador
        </span>
      </header>
      <div className="intro">
        <h1>Foto 3×4, pronta para imprimir.</h1>
        <p>Um recorte perfeito. Uma folha pronta. Sem complicação.</p>
      </div>
      <section className="workspace" aria-label="Preparar fotos 3x4">
        <div className="steps">
          {["Enviar foto", "Ajustar recorte", "Quantidade", "Baixar PDF"].map((label, i) => (
            <div key={label} className="contents">
              {i > 0 && <span className="step-line" />}
              <div className={`step ${i === 0 || image ? "active" : ""}`}>
                <span className="step-number">
                  {image && i === 0 ? <Check size={12} /> : i + 1}
                </span>
                <span>{label}</span>
              </div>
            </div>
          ))}
        </div>
        <div className="workspace-body">
          <div className="editor-panel">
            <div className="section-title">
              <h2>{image ? "Ajustar recorte" : "Sua foto começa aqui"}</h2>
              {image ? (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => inputRef.current?.click()}
                  disabled={loading || busy}
                >
                  <ImagePlus />
                  Trocar imagem
                </Button>
              ) : (
                <span className="format-label">Formato 3 × 4 cm</span>
              )}
            </div>
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              aria-label="Enviar imagem"
              onChange={(event) => {
                void upload(event.target.files?.[0]);
                event.target.value = "";
              }}
            />
            {image ? (
              <>
                <div className="crop-container">
                  <Cropper
                    image={image}
                    crop={crop}
                    zoom={zoom}
                    rotation={rotation}
                    aspect={size.width / size.height}
                    minZoom={1}
                    maxZoom={3}
                    zoomSpeed={0.3}
                    onCropChange={setCrop}
                    onZoomChange={setZoom}
                    onCropComplete={(_, croppedPixels) => setPixels(croppedPixels)}
                    onInteractionStart={() => {
                      setPreview(null);
                      setDownloaded(false);
                    }}
                    showGrid
                  />
                </div>
                <div className="editor-controls">
                  <ZoomIn size={17} />
                  <Slider
                    aria-label="Zoom da foto"
                    min={1}
                    max={3}
                    step={0.01}
                    value={[zoom]}
                    onValueChange={(values) => {
                      const value = values[0];
                      if (value !== undefined) {
                        setZoom(value);
                        setDownloaded(false);
                      }
                    }}
                  />
                  <span className="zoom-value">{Math.round(zoom * 100)}%</span>
                  <span className="control-divider" />
                  <Button
                    variant="outline"
                    size="icon"
                    title="Girar imagem 90°"
                    aria-label="Girar imagem 90°"
                    onClick={() => {
                      setPreview(null);
                      setRotation((value) => (value + 90) % 360);
                      setDownloaded(false);
                    }}
                  >
                    <RotateCw />
                  </Button>
                </div>
                {preview && (
                  <div className="final-preview">
                    <img src={preview} alt="Pré-visualização do recorte final 3x4" />
                    <span>
                      Recorte final · {size.width / 10} × {size.height / 10} cm
                    </span>
                  </div>
                )}
              </>
            ) : (
              <>
                <div
                  className={`upload-zone ${dragging ? "dragging" : ""}`}
                  role="button"
                  tabIndex={0}
                  aria-label="Selecionar ou arrastar foto"
                  onClick={() => inputRef.current?.click()}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      inputRef.current?.click();
                    }
                  }}
                  onDragOver={(event) => {
                    event.preventDefault();
                    setDragging(true);
                  }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={(event) => {
                    event.preventDefault();
                    setDragging(false);
                    void upload(event.dataTransfer.files[0]);
                  }}
                >
                  <div className="upload-icon">
                    {loading ? (
                      <LoaderCircle size={28} className="animate-spin" />
                    ) : (
                      <ImagePlus size={29} strokeWidth={1.5} />
                    )}
                  </div>
                  <strong>{loading ? "Abrindo sua foto…" : "Arraste sua foto até aqui"}</strong>
                  <p>ou selecione uma imagem do seu dispositivo</p>
                  <Button
                    onClick={(event) => {
                      event.stopPropagation();
                      inputRef.current?.click();
                    }}
                    disabled={loading}
                  >
                    <Upload />
                    Selecionar foto
                    <ChevronRight size={14} />
                  </Button>
                  <span className="file-types">JPG, PNG ou WEBP</span>
                </div>
                <div className="upload-note">
                  <LockKeyhole size={12} /> Sua foto fica apenas no seu dispositivo.
                </div>
              </>
            )}
            {error && (
              <p className="error-message" role="alert">
                {error}
              </p>
            )}
            <div className="settings">
              <div className="settings-title">
                <label id="size-label">Tamanho da foto</label>
              </div>
              <div className="size-options" role="group" aria-labelledby="size-label">
                {PHOTO_SIZES.map((option) => (
                  <Button
                    key={option.id}
                    variant={size.id === option.id ? "quantityActive" : "quantity"}
                    aria-pressed={size.id === option.id}
                    onClick={() => {
                      setSize(option);
                      setPreview(null);
                      setPixels(null);
                      setCrop({ x: 0, y: 0 });
                      setZoom(1);
                      setDownloaded(false);
                      if (count !== FILL_SHEET && count > sheetGrid(option).capacity)
                        setCount(FILL_SHEET);
                    }}
                  >
                    {option.label}
                  </Button>
                ))}
              </div>
              <div className="settings-title settings-gap">
                <label id="quantity-label">Quantidade de fotos</label>
                <span>na folha A4</span>
              </div>
              <div className="count-options" role="group" aria-labelledby="quantity-label">
                {PHOTO_COUNTS.map((value) => (
                  <Button
                    key={value}
                    variant={count === value ? "quantityActive" : "quantity"}
                    aria-pressed={count === value}
                    disabled={value > capacity}
                    onClick={() => {
                      setCount(value);
                      setDownloaded(false);
                    }}
                  >
                    {value}
                  </Button>
                ))}
                <Button
                  className="fill-option"
                  variant={count === FILL_SHEET ? "quantityActive" : "quantity"}
                  aria-pressed={count === FILL_SHEET}
                  onClick={() => {
                    setCount(FILL_SHEET);
                    setDownloaded(false);
                  }}
                >
                  Preencher folha
                </Button>
              </div>
              <div className="specs">
                <span>
                  <Ruler size={13} />
                  {size.width / 10} × {size.height / 10} cm por foto
                </span>
                <span>
                  <FileText size={13} />
                  Papel A4
                </span>
                <span>
                  <Check size={13} />
                  Alta qualidade
                </span>
              </div>
            </div>
          </div>
          <div className="preview-panel">
            <div className="section-title">
              <h2 className="preview-heading">
                <FileText size={16} />
                Prévia da impressão
              </h2>
              <span className="format-label">A4</span>
            </div>
            <div className="paper-stage">
              <div className="paper" aria-label={`Folha A4 com ${total} fotos`}>
                <div className="paper-layout">
                  {positions.map((position, i) => (
                    <div
                      className={`paper-photo ${preview ? "filled" : ""}`}
                      key={i}
                      style={{
                        left: `${(position.x / PRINT.paperWidth) * 100}%`,
                        top: `${(position.y / PRINT.paperHeight) * 100}%`,
                        width: `${(position.width / PRINT.paperWidth) * 100}%`,
                        height: `${(position.height / PRINT.paperHeight) * 100}%`,
                      }}
                    >
                      {preview ? (
                        <img src={preview} alt={`Foto ${i + 1}`} />
                      ) : (
                        <FileImage strokeWidth={1} />
                      )}
                    </div>
                  ))}
                </div>
              </div>
              <span className="paper-caption">
                {total} {total === 1 ? "foto" : "fotos"} · 210 × 297 mm
              </span>
            </div>
            <div className="download-area">
              <Button
                variant="download"
                size="lg"
                onClick={() => void download()}
                disabled={!image || !pixels || busy || loading}
              >
                {busy ? <LoaderCircle className="animate-spin" /> : <Download />}
                {busy ? "Preparando seu PDF…" : "Baixar PDF para impressão"}
              </Button>
              <p className="print-warning">
                <Info size={13} className="shrink-0 mt-0.5" />
                Ao imprimir, escolha escala 100% / tamanho real.
              </p>
              {downloaded && (
                <p className="success-message" role="status">
                  PDF pronto! Seu download foi iniciado.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>
      <div className="bottom-note">
        <ShieldCheck size={13} />
        Sem cadastro. Sem envio de imagens. Só sua foto, do seu jeito.
      </div>
    </main>
  );
}
