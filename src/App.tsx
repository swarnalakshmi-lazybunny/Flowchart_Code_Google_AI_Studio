import {
  useCallback,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from "react";
import { motion } from "motion/react";
import {
  AlertTriangle,
  Camera,
  Cpu,
  GitBranch,
  Image as ImageIcon,
  Loader2,
  Play,
  RotateCcw,
  ScanLine,
  Upload,
} from "lucide-react";
import { CameraModal } from "./components/CameraModal";
import { FlowchartResults } from "./components/FlowchartResults";
import { LogicCircuitResults } from "./components/LogicCircuitResults";
import { NotationReference } from "./components/NotationReference";
import {
  SAMPLE_PROBLEMS,
  getSamplePreviewUrl,
  loadSampleImageData,
  type SampleProblem,
} from "./data/samples";
import type { AnalysisResult, ScannerMode } from "./types";

interface LoadedImage {
  dataUrl: string;
  mimeType: string;
  label: string;
  sourceMeta: string;
}

export default function App() {
  const [mode, setMode] = useState<ScannerMode>("flowchart");
  const [image, setImage] = useState<LoadedImage | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const scannerSectionRef = useRef<HTMLElement | null>(null);

  const modeSamples = SAMPLE_PROBLEMS.filter((s) => s.mode === mode);

  const runAnalysis = useCallback(
    async (
      targetImage: LoadedImage,
      targetMode: ScannerMode
    ): Promise<void> => {
      setIsAnalyzing(true);
      setError(null);
      setResult(null);

      try {
        const response = await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            imageBase64: targetImage.dataUrl,
            mimeType: targetImage.mimeType,
            mode: targetMode,
          }),
        });

        const payload = await response.json();
        if (!response.ok) {
          throw new Error(
            payload?.error || "Unable to analyze the diagram image."
          );
        }

        setResult(payload as AnalysisResult);
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Something went wrong while scanning the diagram.";
        setError(message);
      } finally {
        setIsAnalyzing(false);
      }
    },
    []
  );

  function handleModeSwitch(nextMode: ScannerMode) {
    if (nextMode === mode) {
      return;
    }
    setMode(nextMode);
    setResult(null);
    setError(null);
  }

  function processFile(file: File) {
    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file (PNG, JPG, or WebP).");
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      setError("Image size must be under 12 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result !== "string") {
        setError("Could not read the selected image file.");
        return;
      }
      const nextImage: LoadedImage = {
        dataUrl: reader.result,
        mimeType: file.type || "image/jpeg",
        label: file.name,
        sourceMeta: `Uploaded file · ${(file.size / 1024).toFixed(0)} KB`,
      };
      setImage(nextImage);
      setResult(null);
      setError(null);
    };
    reader.onerror = () => {
      setError("Could not read the selected image file.");
    };
    reader.readAsDataURL(file);
  }

  function handleFileInputChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) {
      processFile(file);
    }
    event.target.value = "";
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  }

  function handleCameraCapture(dataUrl: string, mimeType: string) {
    const nextImage: LoadedImage = {
      dataUrl,
      mimeType,
      label: "Camera Snapshot",
      sourceMeta: "Camera capture · Ready to scan",
    };
    setImage(nextImage);
    setResult(null);
    setError(null);
  }

  async function handleSelectSample(sample: SampleProblem) {
    setMode(sample.mode);
    setError(null);
    setResult(null);
    scannerSectionRef.current?.scrollIntoView({ behavior: "smooth" });

    try {
      const { dataUrl, mimeType } = await loadSampleImageData(sample);
      const nextImage: LoadedImage = {
        dataUrl,
        mimeType,
        label: sample.title,
        sourceMeta: `Sample diagram · ${sample.paperType}`,
      };
      setImage(nextImage);
      await runAnalysis(nextImage, sample.mode);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to load the sample diagram.";
      setError(message);
    }
  }

  function handleTryActiveSample() {
    const firstForMode = modeSamples[0] ?? SAMPLE_PROBLEMS[0];
    if (firstForMode) {
      void handleSelectSample(firstForMode);
    }
  }

  function handleResetWorkspace() {
    setImage(null);
    setResult(null);
    setError(null);
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
          <a
            href="#scanner"
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Notebook Scanner
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex"
          >
            <a
              href="#scanner"
              className="transition-colors hover:text-slate-900 hover:underline hover:underline-offset-4 whitespace-nowrap shrink-0"
            >
              Scanner
            </a>
            <a
              href="#samples"
              className="transition-colors hover:text-slate-900 hover:underline hover:underline-offset-4 whitespace-nowrap shrink-0"
            >
              Samples
            </a>
            <a
              href="#reference"
              className="transition-colors hover:text-slate-900 hover:underline hover:underline-offset-4 whitespace-nowrap shrink-0"
            >
              Symbol Guide
            </a>
            <a
              href="#how-it-works"
              className="transition-colors hover:text-slate-900 hover:underline hover:underline-offset-4 whitespace-nowrap shrink-0"
            >
              How It Works
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleTryActiveSample}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1E40AF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] whitespace-nowrap shrink-0"
            >
              <Play className="h-3.5 w-3.5" />
              Try Sample Problem
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* Studio Workspace */}
        <section
          id="scanner"
          ref={scannerSectionRef}
          className="mx-auto max-w-7xl px-4 pt-8 pb-14 sm:px-6 lg:px-8"
        >
          {/* Compact Intro & Mode Switcher Bar */}
          <div className="flex flex-col justify-between gap-6 border-b border-slate-200 pb-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <h1
                className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl"
                style={{ textWrap: "balance" }}
              >
                Turn hand-drawn notebook diagrams into C code &amp; truth tables
              </h1>
              <p className="mt-2 text-[15px] leading-relaxed text-slate-600">
                Upload a notebook photo or snap one with your camera. Choose a
                scanner mode to generate commented C code or simplified Boolean
                logic.
              </p>
            </div>

            {/* Mode Selector */}
            <div
              className="inline-flex w-full items-center gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1 sm:w-auto shrink-0"
              role="tablist"
              aria-label="Scanner Mode"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === "flowchart"}
                onClick={() => handleModeSwitch("flowchart")}
                className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors sm:flex-initial whitespace-nowrap shrink-0 ${
                  mode === "flowchart"
                    ? "bg-white text-[#1D4ED8] shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <GitBranch className="h-4 w-4 shrink-0" />
                Flowchart to C Code
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === "logic"}
                onClick={() => handleModeSwitch("logic")}
                className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors sm:flex-initial whitespace-nowrap shrink-0 ${
                  mode === "logic"
                    ? "bg-white text-[#1D4ED8] shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Cpu className="h-4 w-4 shrink-0" />
                Logic Circuit to Truth Table
              </button>
            </div>
          </div>

          {/* Two-Column Workbench */}
          <div className="mt-8 grid items-start gap-8 lg:grid-cols-12">
            {/* Left Zone: Diagram Input & Inspection Stage */}
            <div className="lg:col-span-5">
              <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h2 className="text-base font-semibold text-slate-900">
                      Diagram Input
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {mode === "flowchart"
                        ? "Photo of a hand-drawn algorithm flowchart"
                        : "Photo of a hand-drawn digital logic gate schematic"}
                    </p>
                  </div>
                  {image && (
                    <button
                      type="button"
                      onClick={handleResetWorkspace}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 whitespace-nowrap shrink-0"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Clear
                    </button>
                  )}
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileInputChange}
                  className="hidden"
                />

                {!image ? (
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    className={`mt-4 flex flex-col items-center justify-center rounded-xl border border-dashed p-8 text-center transition-colors ${
                      isDragging
                        ? "border-[#1D4ED8] bg-[#1D4ED8]/[0.04]"
                        : "border-slate-300 bg-slate-50/60"
                    }`}
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700">
                      <ImageIcon className="h-5 w-5" />
                    </div>
                    <p className="mt-4 text-sm font-medium text-slate-900">
                      Drop your notebook photo here
                    </p>
                    <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-500">
                      Supports PNG, JPG, or WebP up to 12 MB. Works best with
                      overhead shots in clear lighting.
                    </p>

                    <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#1D4ED8] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1E40AF] whitespace-nowrap shrink-0"
                      >
                        <Upload className="h-4 w-4" />
                        Upload Photo
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsCameraOpen(true)}
                        className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
                      >
                        <Camera className="h-4 w-4" />
                        Take Photo
                      </button>
                    </div>

                    <div className="mt-5 border-t border-slate-200 pt-4 w-full">
                      <button
                        type="button"
                        onClick={handleTryActiveSample}
                        className="inline-flex min-h-10 items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-[#1D4ED8] transition-colors hover:bg-[#1D4ED8]/[0.06] whitespace-nowrap shrink-0"
                      >
                        <Play className="h-3.5 w-3.5" />
                        Try Sample Problem ({mode === "flowchart" ? "Flowchart" : "Logic Circuit"})
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="mt-4 space-y-4">
                    <div className="graph-paper-bg overflow-hidden rounded-xl border border-slate-200">
                      <img
                        src={image.dataUrl}
                        alt={image.label}
                        referrerPolicy="no-referrer"
                        className="aspect-4/3 w-full object-contain p-2"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                      <span className="truncate font-medium text-slate-800">
                        {image.label}
                      </span>
                      <span>{image.sourceMeta}</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => void runAnalysis(image, mode)}
                        disabled={isAnalyzing}
                        className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-[#1D4ED8] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1E40AF] disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap shrink-0"
                      >
                        {isAnalyzing ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Scanning Diagram...
                          </>
                        ) : (
                          <>
                            <ScanLine className="h-4 w-4" />
                            {mode === "flowchart"
                              ? "Convert to C Code"
                              : "Generate Truth Table"}
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isAnalyzing}
                        className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap shrink-0"
                        title="Upload a different photo"
                      >
                        <Upload className="h-4 w-4" />
                        Replace
                      </button>

                      <button
                        type="button"
                        onClick={() => setIsCameraOpen(true)}
                        disabled={isAnalyzing}
                        className="inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
                        aria-label="Take a new photo with camera"
                        title="Take photo with camera"
                      >
                        <Camera className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* Quick Sample Presets for Current Mode */}
                <div className="mt-6 border-t border-slate-200 pt-4">
                  <div className="text-xs font-medium text-slate-500">
                    Quick sample diagrams
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {modeSamples.map((sample) => (
                      <button
                        key={sample.id}
                        type="button"
                        disabled={isAnalyzing}
                        onClick={() => void handleSelectSample(sample)}
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-50 whitespace-nowrap shrink-0"
                      >
                        <Play className="h-3 w-3 text-[#1D4ED8]" />
                        {sample.title}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Zone: Analysis Output Deck */}
            <div className="lg:col-span-7">
              <div className="min-h-[460px] rounded-xl border border-slate-200 bg-white p-5 sm:p-7">
                {isAnalyzing ? (
                  <div className="flex min-h-[400px] flex-col items-center justify-center text-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-[#1D4ED8]">
                      <Loader2 className="h-6 w-6 animate-spin" />
                    </div>
                    <h3 className="mt-4 text-base font-semibold text-slate-900">
                      {mode === "flowchart"
                        ? "Tracing flowchart blocks and generating C code..."
                        : "Identifying logic gates and building truth table..."}
                    </h3>
                    <p className="mt-1.5 max-w-sm text-sm text-slate-500">
                      Reading handwriting, shapes, and directional connections
                      from your diagram.
                    </p>
                  </div>
                ) : error ? (
                  <div className="flex min-h-[400px] flex-col items-center justify-center text-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-red-200 bg-red-50 text-red-700">
                      <AlertTriangle className="h-6 w-6" />
                    </div>
                    <h3 className="mt-4 text-base font-semibold text-slate-900">
                      Scan could not be completed
                    </h3>
                    <p className="mt-1.5 max-w-md text-sm leading-relaxed text-slate-600">
                      {error}
                    </p>
                    {image && (
                      <button
                        type="button"
                        onClick={() => void runAnalysis(image, mode)}
                        className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#1D4ED8] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1E40AF] whitespace-nowrap shrink-0"
                      >
                        <RotateCcw className="h-4 w-4" />
                        Retry Scan
                      </button>
                    )}
                  </div>
                ) : result ? (
                  <motion.div
                    key={`${result.mode}-${result.title}`}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  >
                    {result.mode === "flowchart" ? (
                      <FlowchartResults result={result} />
                    ) : (
                      <LogicCircuitResults result={result} />
                    )}
                  </motion.div>
                ) : (
                  <div className="flex min-h-[400px] flex-col justify-between">
                    <div>
                      <div className="text-xs font-medium text-slate-500">
                        {mode === "flowchart"
                          ? "Flowchart to C Code Output"
                          : "Logic Circuit to Truth Table Output"}
                      </div>
                      <h2 className="mt-1.5 text-xl font-semibold tracking-tight text-slate-900">
                        {mode === "flowchart"
                          ? "Ready to translate your flowchart"
                          : "Ready to analyze your logic circuit"}
                      </h2>
                      <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600">
                        {mode === "flowchart"
                          ? "Upload a notebook sketch or try a sample flowchart on the left. You will get an ordered block trace, plain-English walkthrough, compilable C code, and sample I/O test runs."
                          : "Upload a hand-drawn schematic or try a sample circuit on the left. You will get every gate identified, raw and simplified Boolean expressions, an interactive bit tester, and a complete Markdown truth table."}
                      </p>

                      <div className="mt-7 grid gap-4 sm:grid-cols-3">
                        {mode === "flowchart" ? (
                          <>
                            <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-4">
                              <div className="text-xs font-semibold text-slate-900">
                                01. Plain-English Steps
                              </div>
                              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                                Explains every input, loop, and branch condition
                                clearly.
                              </p>
                            </div>
                            <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-4">
                              <div className="text-xs font-semibold text-slate-900">
                                02. Commented C Code
                              </div>
                              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                                Generates clean ANSI C with scanf/printf and
                                copy/download tools.
                              </p>
                            </div>
                            <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-4">
                              <div className="text-xs font-semibold text-slate-900">
                                03. Sample I/O Traces
                              </div>
                              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                                Verifies expected console outputs across test
                                values.
                              </p>
                            </div>
                          </>
                        ) : (
                          <>
                            <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-4">
                              <div className="text-xs font-semibold text-slate-900">
                                01. Gate Inventory
                              </div>
                              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                                Detects AND, OR, NOT, XOR, NAND, and NOR gates
                                with wire labels.
                              </p>
                            </div>
                            <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-4">
                              <div className="text-xs font-semibold text-slate-900">
                                02. Boolean Algebra
                              </div>
                              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                                Derives the traced formula and simplifies it
                                step by step.
                              </p>
                            </div>
                            <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-4">
                              <div className="text-xs font-semibold text-slate-900">
                                03. Markdown Truth Table
                              </div>
                              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                                Evaluates all binary states with live bit
                                testing and Markdown export.
                              </p>
                            </div>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-5">
                      <span className="text-xs text-slate-500">
                        {image
                          ? "Diagram loaded. Click the scan button on the left to start."
                          : "No diagram loaded yet — test immediately with a sample."}
                      </span>
                      <button
                        type="button"
                        onClick={
                          image
                            ? () => void runAnalysis(image, mode)
                            : handleTryActiveSample
                        }
                        className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1E40AF] whitespace-nowrap shrink-0"
                      >
                        {image ? (
                          <>
                            <ScanLine className="h-3.5 w-3.5" />
                            Run Scan Now
                          </>
                        ) : (
                          <>
                            <Play className="h-3.5 w-3.5" />
                            Try Sample Problem
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Sample Problem Gallery */}
        <section
          id="samples"
          className="border-t border-slate-200 bg-white py-14"
          aria-labelledby="samples-heading"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <h2
                  id="samples-heading"
                  className="text-2xl font-semibold tracking-tight text-slate-900"
                >
                  Sample Notebook Problems
                </h2>
                <p className="mt-1.5 text-sm text-slate-600">
                  Select any sample sketch below to load it into the scanner and
                  run a live analysis.
                </p>
              </div>
            </div>

            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {SAMPLE_PROBLEMS.map((sample) => {
                const previewSrc = getSamplePreviewUrl(sample);
                return (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => void handleSelectSample(sample)}
                    className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white text-left transition-colors hover:border-[#1D4ED8]/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
                  >
                    <div className="aspect-4/3 w-full overflow-hidden border-b border-slate-200 bg-slate-100">
                      {previewSrc ? (
                        <img
                          src={previewSrc}
                          alt={sample.title}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-slate-400">
                          <ImageIcon className="h-8 w-8" />
                        </div>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-4">
                      <div>
                        <div className="flex items-center gap-1.5 text-xs text-slate-500">
                          <span>
                            {sample.mode === "flowchart"
                              ? "Flowchart to C"
                              : "Logic Circuit"}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{sample.paperType}</span>
                        </div>
                        <h3 className="mt-1.5 text-sm font-semibold text-slate-900 group-hover:text-[#1D4ED8]">
                          {sample.title}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600">
                          {sample.subtitle}
                        </p>
                      </div>
                      <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8]">
                        <Play className="h-3 w-3" />
                        Scan This Sample
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section
          id="how-it-works"
          className="border-t border-slate-200 bg-[#F8FAFC] py-14"
          aria-labelledby="how-heading"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2
              id="how-heading"
              className="text-2xl font-semibold tracking-tight text-slate-900"
            >
              How the Scanner Works
            </h2>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              <div className="rounded-xl border border-slate-200 bg-white p-6">
                <div className="font-mono text-xs font-semibold text-[#1D4ED8] tabular-nums">
                  01
                </div>
                <h3 className="mt-2 text-base font-semibold text-slate-900">
                  Capture or Upload Your Sketch
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Snap an overhead photo of lined or graph notebook paper, or
                  drag an existing photo into the scanner stage.
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-6">
                <div className="font-mono text-xs font-semibold text-[#1D4ED8] tabular-nums">
                  02
                </div>
                <h3 className="mt-2 text-base font-semibold text-slate-900">
                  Select Your Engineering Mode
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Switch between Flowchart to C Code for CS assignments or Logic
                  Circuit to Truth Table for digital design labs.
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-6">
                <div className="font-mono text-xs font-semibold text-[#1D4ED8] tabular-nums">
                  03
                </div>
                <h3 className="mt-2 text-base font-semibold text-slate-900">
                  Verify, Test &amp; Export
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Review traced blocks or gate connections, toggle live input
                  bits, download your `.c` program, or copy the Markdown truth
                  table.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Symbol & Gate Guide */}
        <div className="border-t border-slate-200 bg-white">
          <NotationReference />
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-[#F8FAFC] py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <span>Notebook Flowchart &amp; Logic Gate Scanner</span>
          <div className="flex items-center gap-6">
            <a href="#scanner" className="hover:text-slate-900">
              Scanner
            </a>
            <a href="#samples" className="hover:text-slate-900">
              Samples
            </a>
            <a href="#reference" className="hover:text-slate-900">
              Symbol Guide
            </a>
          </div>
        </div>
      </footer>

      <CameraModal
        isOpen={isCameraOpen}
        onClose={() => setIsCameraOpen(false)}
        onCapture={handleCameraCapture}
        onFallbackFilePick={() => fileInputRef.current?.click()}
      />
    </div>
  );
}
