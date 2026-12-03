import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import Cropper from "react-easy-crop";
import {
  Check,
  ChevronRight,
  Download,
  FileImage,
  FileText,
  Heart,
  Share2,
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
import { Logo } from "@/components/logo";
import { DonateDialog } from "@/components/DonateDialog";
import { DONATE, isDonateEnabled } from "@/lib/donate";
import { PaperPicker } from "@/components/editor/PaperPicker";
import { AdjustControls } from "@/components/editor/AdjustControls";
import { CropGuides, MeasureCaption } from "@/components/editor/CropGuides";
import { QualityPanel, type Analysis } from "@/components/editor/QualityPanel";
import { QuantityPicker } from "@/components/editor/QuantityPicker";
import { SheetPreview } from "@/components/editor/SheetPreview";
import { SizePicker } from "@/components/editor/SizePicker";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { NO_ADJUSTMENTS, cssFilter, flipAxis, type Adjustments } from "@/lib/photo-adjust";
import {
  cropPhoto,
  buildPhotoPdf,
  saveBlob,
  loadImage,
  mirrorImage,
  type CropPixels,
} from "@/lib/photo-print";
import { analyzeFace, measureFaceMm } from "@/lib/face-analyzer";
import { centeredCrop, rotatedSize } from "@/lib/photo-crop";
import { evaluateQuality } from "@/lib/photo-quality";
import { PDF_FILENAME, canSharePdf, sharePdf } from "@/lib/share-pdf";
import { STEPS, canEnter, nextStep, prevStep } from "@/lib/steps";
import {
  DEFAULT_COUNT,
  FILL_SHEET,
  PAPERS,
  type PaperId,
  PHOTO_SIZES,
  layoutSheet,
  remainingCapacity,
  type PhotoCount,
  type PhotoSize,
  type PhotoSizeId,
  type SizeSelection,
} from "@/lib/print-layout";

type SizeCrop = { crop: { x: number; y: number }; zoom: number; pixels: CropPixels | null };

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
  const [paperId, setPaperId] = useState<PaperId>("a4");
  const [cutLines, setCutLines] = useState(false);
  const saved = useRef<{ selected: PhotoSizeId[]; counts: Record<PhotoSizeId, PhotoCount> } | null>(
    null,
  );
  const paper = PAPERS[paperId];
  const [image, setImage] = useState<string | null>(null);
  const [naturalSize, setNaturalSize] = useState<{ width: number; height: number } | null>(null);
  const [step, setStep] = useState(0);
  const [analysis, setAnalysis] = useState<Analysis>({ status: "loading", warnings: [] });
  const [measured, setMeasured] = useState<{ faceWidthMm: number; headHeightMm: number } | null>(
    null,
  );
  const [frame, setFrame] = useState<{ width: number; height: number } | null>(null);
  const [view, setView] = useState<string | null>(null);
  const [adjust, setAdjust] = useState<Adjustments>(NO_ADJUSTMENTS);
  const [rotation, setRotation] = useState(0);
  const [selected, setSelected] = useState<PhotoSizeId[]>(["3x4"]);
  const [counts, setCounts] = useState<Record<PhotoSizeId, PhotoCount>>({
    "3x4": DEFAULT_COUNT,
    "4x6": DEFAULT_COUNT,
    "5x7": DEFAULT_COUNT,
  });
  const [active, setActive] = useState<PhotoSizeId>("3x4");
  const [crops, setCrops] = useState<Partial<Record<PhotoSizeId, SizeCrop>>>({});
  const [previews, setPreviews] = useState<Partial<Record<PhotoSizeId, string>>>({});
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [pdf, setPdf] = useState<Blob | null>(null);
  const [canShare, setCanShare] = useState(false);
  // Só em aparelhos de toque (celular/tablet); no computador o Chrome também aceita
  // compartilhar, mas ali o download direto é o esperado.
  useEffect(
    () => setCanShare(window.matchMedia("(pointer: coarse)").matches && canSharePdf(navigator)),
    [],
  );
  const [donateOpen, setDonateOpen] = useState(false);
  const donateEnabled = isDonateEnabled(DONATE);

  const selectedSizes: PhotoSize[] = PHOTO_SIZES.filter((s) => selected.includes(s.id));
  const selection: SizeSelection = selectedSizes.map((s) => ({
    sizeId: s.id,
    count: counts[s.id],
  }));
  const placements = (() => {
    try {
      return layoutSheet(paper, selection);
    } catch {
      return [];
    }
  })();
  const activeSize = selectedSizes.find((s) => s.id === active) ?? selectedSizes[0]!;
  const activeCrop = crops[activeSize.id] ?? { crop: { x: 0, y: 0 }, zoom: 1, pixels: null };

  function pixelsFor(size: PhotoSize): CropPixels | null {
    const manual = crops[size.id]?.pixels;
    if (manual) return manual;
    if (!naturalSize) return null;
    return centeredCrop(
      rotatedSize(naturalSize.width, naturalSize.height, rotation),
      size.width / size.height,
    );
  }

  function updateCrop(id: PhotoSizeId, patch: Partial<SizeCrop>) {
    setCrops((prev) => ({
      ...prev,
      [id]: { crop: { x: 0, y: 0 }, zoom: 1, pixels: null, ...prev[id], ...patch },
    }));
    setDownloaded(false);
  }

  useEffect(() => {
    if (!image) {
      setView(null);
      return;
    }
    if (!adjust.flip) {
      setView(image);
      return;
    }
    let isActive = true;
    mirrorImage(image, flipAxis(rotation))
      .then((result) => isActive && setView(result))
      .catch(() => isActive && setError("Não foi possível espelhar a imagem."));
    return () => {
      isActive = false;
    };
  }, [image, adjust.flip, rotation]);

  useEffect(() => {
    if (!view || !naturalSize) return;
    let isActive = true;
    const timer = setTimeout(() => {
      Promise.all(
        selectedSizes.map(async (size) => {
          const pixels = pixelsFor(size);
          return [
            size.id,
            pixels ? await cropPhoto(view, pixels, rotation, size, adjust) : null,
          ] as const;
        }),
      )
        .then((entries) => {
          if (!isActive) return;
          const next: Partial<Record<PhotoSizeId, string>> = {};
          for (const [id, url] of entries) if (url) next[id] = url;
          setPreviews(next);
        })
        .catch(() => {
          if (isActive) setError("Não foi possível preparar o recorte. Tente trocar a imagem.");
        });
    }, 120);
    return () => {
      isActive = false;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, naturalSize, rotation, selected, crops, adjust.brightness, adjust.contrast]);

  const activePreview = previews[activeSize.id];
  useEffect(() => {
    if (!activePreview) {
      setMeasured(null);
      return;
    }
    let isActive = true;
    measureFaceMm(activePreview, activeSize.width, activeSize.height)
      .then((result) => isActive && setMeasured(result))
      .catch(() => isActive && setMeasured(null));
    return () => {
      isActive = false;
    };
  }, [activePreview, activeSize.width, activeSize.height]);

  function changePaper(id: PaperId) {
    if (id === paperId) return;
    setDownloaded(false);
    if (id === "foto10x15") {
      saved.current = { selected, counts };
      setSelected(["3x4"]);
      setActive("3x4");
      setCounts((prev) => ({ ...prev, "3x4": DEFAULT_COUNT }));
    } else if (saved.current) {
      setSelected(saved.current.selected);
      setCounts(saved.current.counts);
      setActive(saved.current.selected[0]!);
      saved.current = null;
    }
    setPaperId(id);
  }

  function toggleSize(id: PhotoSizeId) {
    setDownloaded(false);
    if (selected.includes(id)) {
      if (selected.length === 1) return;
      const rest = selected.filter((value) => value !== id);
      setSelected(rest);
      if (active === id) setActive(rest[0]!);
    } else {
      setSelected([...selected, id]);
      setCounts((prev) => ({ ...prev, [id]: DEFAULT_COUNT }));
    }
  }

  function changeCount(id: PhotoSizeId, count: PhotoCount) {
    setCounts((prev) => ({ ...prev, [id]: count }));
    setDownloaded(false);
  }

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
      const loaded = await loadImage(source);
      if (sequence !== uploadSequence.current) return;
      setPreviews({});
      setCrops({});
      setRotation(0);
      setAdjust(NO_ADJUSTMENTS);
      setMeasured(null);
      setStep(0);
      setAnalysis({ status: "loading", warnings: [] });
      setNaturalSize({ width: loaded.naturalWidth, height: loaded.naturalHeight });
      setImage(source);
      // Análise local; se o detector não carregar, o fluxo segue sem avisos.
      analyzeFace(source)
        .then((result) => {
          if (sequence === uploadSequence.current)
            setAnalysis({ status: "done", warnings: evaluateQuality(result) });
        })
        .catch(() => {
          if (sequence === uploadSequence.current)
            setAnalysis({ status: "unavailable", warnings: [] });
        });
    } catch (reason) {
      if (sequence === uploadSequence.current)
        setError(reason instanceof Error ? reason.message : "Não foi possível abrir essa imagem.");
    } finally {
      if (sequence === uploadSequence.current) setLoading(false);
    }
  }

  async function download() {
    if (!view || !naturalSize || busy) return;
    setBusy(true);
    setError("");
    setDownloaded(false);
    setPdf(null);
    try {
      const photos: Partial<Record<PhotoSizeId, string>> = {};
      for (const size of selectedSizes) {
        const pixels = pixelsFor(size);
        if (!pixels) throw new Error("Sem recorte");
        photos[size.id] = await cropPhoto(view, pixels, rotation, size, adjust);
      }
      const blob = await buildPhotoPdf(photos, placements, paper, { cutLines });
      setPdf(blob);
      // No celular o toque de "Compartilhar" (abaixo) é o caminho confiável; no computador baixa direto.
      if (!canShare) saveBlob(blob, PDF_FILENAME);
      setDownloaded(true);
    } catch {
      setError("Não foi possível gerar o PDF. Tente novamente.");
    } finally {
      setBusy(false);
    }
  }

  async function share() {
    if (!pdf) return;
    try {
      await sharePdf(pdf, PDF_FILENAME, navigator);
    } catch {
      setError('Não foi possível compartilhar. Use "Salvar PDF" abaixo.');
    }
  }

  /** Recomeça com outra foto; mantém papel, tamanhos e quantidades escolhidos. */
  function startOver() {
    uploadSequence.current++;
    setImage(null);
    setView(null);
    setNaturalSize(null);
    setCrops({});
    setPreviews({});
    setRotation(0);
    setAdjust(NO_ADJUSTMENTS);
    setMeasured(null);
    setAnalysis({ status: "loading", warnings: [] });
    setError("");
    setLoading(false);
    setDownloaded(false);
    setStep(0);
  }

  function go(target: number) {
    if (!canEnter(target, Boolean(image))) return;
    setDownloaded(false);
    setStep(target);
  }

  const titles = [
    image ? "Sua foto" : "Sua foto começa aqui",
    "Escolha a folha",
    "Ajustar recorte",
    "Revisar e baixar",
  ];
  const lastStep = STEPS.length - 1;
  const showDownload = Boolean(STEPS[step]?.canDownload);

  const uploadZone = (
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
  );

  return (
    <main className="app-shell">
      <header className="header">
        <Logo />
        <span className="local-badge">
          <ShieldCheck size={14} /> 100% no seu navegador
        </span>
      </header>
      <div className={step > 0 && image ? "intro compact" : "intro"}>
        <h1>Foto 3×4, pronta para imprimir.</h1>
        <p>Um recorte perfeito. Uma folha pronta. Sem complicação.</p>
      </div>
      <section className="workspace" aria-label="Preparar fotos 3x4">
        <nav className="steps" aria-label="Passos">
          {STEPS.map((item, i) => (
            <div key={item.id} className="contents">
              {i > 0 && <span className="step-line" />}
              <button
                type="button"
                className={`step ${i <= step ? "active" : ""}`}
                aria-current={i === step ? "step" : undefined}
                disabled={!canEnter(i, Boolean(image))}
                onClick={() => go(i)}
              >
                <span className="step-number">{i < step ? <Check size={12} /> : i + 1}</span>
                <span>{item.label}</span>
              </button>
            </div>
          ))}
        </nav>
        <div className="workspace-body">
          <div className="editor-panel">
            <div className="section-title">
              <h2>{titles[step]}</h2>
              {image && step === 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => inputRef.current?.click()}
                  disabled={loading || busy}
                >
                  <ImagePlus />
                  Trocar imagem
                </Button>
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

            {step === 0 &&
              (image ? (
                <>
                  <div className="crop-container">
                    <img
                      src={image}
                      alt="Sua foto enviada"
                      className="absolute inset-0 h-full w-full object-contain"
                    />
                  </div>
                  <QualityPanel analysis={analysis} />
                </>
              ) : (
                uploadZone
              ))}

            {step === 1 && (
              <div className="settings" style={{ borderTop: 0, marginTop: 0, paddingTop: 0 }}>
                <div className="settings-title">
                  <label>Papel</label>
                </div>
                <PaperPicker value={paperId} onChange={changePaper} />
                <div className="settings-title settings-gap">
                  <label id="size-label">Tamanhos da foto</label>
                </div>
                <SizePicker
                  selected={selected}
                  onToggle={toggleSize}
                  {...(paperId === "foto10x15" ? { only: "3x4" as const } : {})}
                />
                <div className="settings-title settings-gap">
                  <label id="quantity-label">Quantidade de fotos</label>
                  <span>na folha {paper.label}</span>
                </div>
                {selectedSizes.map((option) => (
                  <QuantityPicker
                    key={option.id}
                    size={option}
                    count={counts[option.id]}
                    capacity={remainingCapacity(paper, selection, option.id)}
                    showTitle={selectedSizes.length > 1}
                    onChange={(value) => changeCount(option.id, value)}
                  />
                ))}
                <label className="mt-4 flex cursor-pointer items-center gap-2 text-sm">
                  <Checkbox
                    checked={cutLines}
                    onCheckedChange={(value) => {
                      setCutLines(value === true);
                      setDownloaded(false);
                    }}
                    aria-label="Linhas de corte"
                  />
                  Linhas de corte ao redor de cada foto
                </label>
                <div className="specs">
                  <span>
                    <Ruler size={13} />
                    {selectedSizes.map((option) => option.label).join(" + ")} por foto
                  </span>
                  <span>
                    <FileText size={13} />
                    Papel {paper.label}
                  </span>
                  <span>
                    <Check size={13} />
                    Alta qualidade
                  </span>
                </div>
              </div>
            )}

            {step === 2 && image && (
              <>
                {selectedSizes.length > 1 && (
                  <div
                    className="size-options mb-3"
                    role="tablist"
                    aria-label="Recorte por tamanho"
                  >
                    {selectedSizes.map((option) => (
                      <Button
                        key={option.id}
                        role="tab"
                        aria-selected={activeSize.id === option.id}
                        variant={activeSize.id === option.id ? "quantityActive" : "quantity"}
                        onClick={() => setActive(option.id)}
                      >
                        {option.label}
                      </Button>
                    ))}
                  </div>
                )}
                <p className="mb-2 text-xs text-muted-foreground">
                  Arraste a foto para posicionar e use o zoom para aproximar.
                </p>
                <div className="crop-container">
                  <Cropper
                    key={activeSize.id}
                    image={view ?? image}
                    style={{ mediaStyle: { filter: cssFilter(adjust) } }}
                    crop={activeCrop.crop}
                    zoom={activeCrop.zoom}
                    rotation={rotation}
                    aspect={activeSize.width / activeSize.height}
                    minZoom={1}
                    maxZoom={3}
                    zoomSpeed={0.3}
                    onCropChange={(value) => updateCrop(activeSize.id, { crop: value })}
                    onZoomChange={(value) => updateCrop(activeSize.id, { zoom: value })}
                    onCropComplete={(_, croppedPixels) =>
                      updateCrop(activeSize.id, { pixels: croppedPixels })
                    }
                    onCropSizeChange={setFrame}
                    onInteractionStart={() => setDownloaded(false)}
                    showGrid
                  />
                  <CropGuides size={activeSize} frame={frame} />
                </div>
                <div className="editor-controls">
                  <ZoomIn size={17} />
                  <span className="w-16 shrink-0 text-xs text-muted-foreground">Zoom</span>
                  <Slider
                    aria-label="Zoom da foto"
                    min={1}
                    max={3}
                    step={0.01}
                    value={[activeCrop.zoom]}
                    onValueChange={(values) => {
                      const value = values[0];
                      if (value !== undefined) updateCrop(activeSize.id, { zoom: value });
                    }}
                  />
                  <span className="zoom-value">{Math.round(activeCrop.zoom * 100)}%</span>
                  <span className="control-divider" />
                  <Button
                    variant="outline"
                    size="icon"
                    title="Girar imagem 90°"
                    aria-label="Girar imagem 90°"
                    onClick={() => {
                      setPreviews({});
                      setCrops({});
                      setRotation((value) => (value + 90) % 360);
                      setDownloaded(false);
                    }}
                  >
                    <RotateCw />
                  </Button>
                </div>
                <AdjustControls
                  value={adjust}
                  onChange={(patch) => {
                    if ("flip" in patch) {
                      setCrops({});
                      setPreviews({});
                    }
                    setAdjust((prev) => ({ ...prev, ...patch }));
                    setDownloaded(false);
                  }}
                  onReset={() => {
                    if (adjust.flip) {
                      setCrops({});
                      setPreviews({});
                    }
                    setAdjust(NO_ADJUSTMENTS);
                    setDownloaded(false);
                  }}
                />
                <MeasureCaption size={activeSize} measured={measured} />
              </>
            )}

            {step === 3 && (
              <div className="grid gap-4 text-sm">
                <p className="text-muted-foreground">Tudo certo? Confira como o PDF vai ficar.</p>
                <ul className="flex flex-wrap gap-2" aria-label="Resumo da folha">
                  <li className="rounded-full bg-accent px-3 py-1 text-xs font-medium text-primary">
                    Papel {paper.label}
                  </li>
                  {selectedSizes.map((option) => (
                    <li
                      key={option.id}
                      className="rounded-full bg-accent px-3 py-1 text-xs font-medium text-primary"
                    >
                      {placements.filter((p) => p.sizeId === option.id).length} × {option.label}
                    </li>
                  ))}
                  {cutLines && (
                    <li className="rounded-full bg-accent px-3 py-1 text-xs font-medium text-primary">
                      Linhas de corte
                    </li>
                  )}
                </ul>
                <p className="text-xs text-muted-foreground">
                  A marca d&apos;água aparece só na prévia ao lado; o PDF sai sem ela.
                </p>
                <div className="download-area">
                  <Button
                    variant="download"
                    size="lg"
                    onClick={() => void download()}
                    disabled={!image || !naturalSize || busy || loading}
                  >
                    {busy ? <LoaderCircle className="animate-spin" /> : <Download />}
                    {busy ? "Preparando seu PDF…" : "Baixar PDF para impressão"}
                  </Button>
                  <p className="print-warning">
                    <Info size={13} className="shrink-0 mt-0.5" />
                    Ao imprimir, escolha escala 100% / tamanho real.
                  </p>
                  {downloaded && canShare && pdf && (
                    <div className="mt-3 grid gap-2">
                      <Button variant="download" size="lg" onClick={() => void share()}>
                        <Share2 />
                        Compartilhar ou salvar PDF
                      </Button>
                      <button
                        type="button"
                        className="text-xs text-muted-foreground underline"
                        onClick={() => saveBlob(pdf, PDF_FILENAME)}
                      >
                        Salvar PDF no aparelho
                      </button>
                    </div>
                  )}
                  {downloaded && (
                    <p className="success-message" role="status">
                      {canShare
                        ? "PDF pronto! Toque em compartilhar para enviar ao WhatsApp ou salvar."
                        : "PDF pronto! Seu download foi iniciado."}
                    </p>
                  )}
                  {downloaded && donateEnabled && (
                    <div className="mt-3 grid gap-2 rounded-md bg-accent p-3 text-sm" role="note">
                      <p>Gostou? O Recorta34 é grátis. Se te ajudou, apoie com um Pix.</p>
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => setDonateOpen(true)}>
                          <Heart />
                          Apoiar com Pix
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {error && (
              <p className="error-message" role="alert">
                {error}
              </p>
            )}

            <div className="mt-6 flex items-center justify-between gap-3">
              {step > 0 ? (
                <Button variant="ghost" onClick={() => go(prevStep(step))}>
                  Voltar
                </Button>
              ) : (
                <span />
              )}
              {step === lastStep && (
                <Button variant="outline" onClick={startOver}>
                  <ImagePlus />
                  Nova foto
                </Button>
              )}
              {step < lastStep && (
                <Button
                  onClick={() => go(nextStep(step, Boolean(image)))}
                  disabled={!image || loading}
                >
                  Continuar
                  <ChevronRight size={14} />
                </Button>
              )}
            </div>
          </div>
          {
            <div className="preview-panel">
              <div className="section-title">
                <h2 className="preview-heading">
                  <FileText size={16} />
                  Prévia da impressão
                </h2>
                <span className="format-label">{paper.label}</span>
              </div>
              <SheetPreview
                paper={paper}
                placements={placements}
                previews={previews}
                cutLines={cutLines}
                watermark
                {...(showDownload ? { zoomable: true } : {})}
              />
            </div>
          }
        </div>
      </section>
      <div className="bottom-note">
        <ShieldCheck size={13} />
        Sem cadastro. Sem envio de imagens. Só sua foto, do seu jeito.
      </div>
      <div className="bottom-note">
        <span className="inline-flex items-center gap-1">
          Feito com
          <Heart size={13} className="fill-primary text-primary" aria-label="amor" />
          por{" "}
          <a
            className="font-semibold text-primary underline-offset-2 hover:underline"
            href={DONATE.creditUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            {DONATE.creditName}
          </a>
        </span>
      </div>
      {donateEnabled && (
        <DonateDialog open={donateOpen} onOpenChange={setDonateOpen} config={DONATE} />
      )}
    </main>
  );
}
