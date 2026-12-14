import type { ScannerMode } from "../types";

export interface SampleProblem {
  id: string;
  mode: ScannerMode;
  title: string;
  subtitle: string;
  paperType: string;
  imageUrl?: string;
  svgMarkup?: string;
}

const THREE_INPUT_CIRCUIT_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
  <defs>
    <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse">
      <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#b8d4c8" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="800" height="600" fill="#f7faf8"/>
  <rect x="28" y="28" width="744" height="544" fill="url(#grid)" stroke="#7da896" stroke-width="2"/>
  <text x="56" y="76" font-family="IBM Plex Mono, monospace" font-size="24" font-weight="600" fill="#172554">LOGIC CIRCUIT: 3-INPUT COMBINATIONAL</text>
  
  <!-- Inputs -->
  <text x="72" y="176" font-family="IBM Plex Mono, monospace" font-size="30" font-weight="700" fill="#0f172a">A</text>
  <line x1="112" y1="166" x2="260" y2="166" stroke="#1e293b" stroke-width="4" stroke-linecap="round"/>

  <text x="72" y="246" font-family="IBM Plex Mono, monospace" font-size="30" font-weight="700" fill="#0f172a">B</text>
  <line x1="112" y1="236" x2="260" y2="236" stroke="#1e293b" stroke-width="4" stroke-linecap="round"/>

  <text x="72" y="406" font-family="IBM Plex Mono, monospace" font-size="30" font-weight="700" fill="#0f172a">C</text>
  <line x1="112" y1="396" x2="260" y2="396" stroke="#1e293b" stroke-width="4" stroke-linecap="round"/>

  <!-- AND gate -->
  <path d="M 260 140 L 325 140 A 61 61 0 0 1 325 262 L 260 262 Z" fill="#ffffff" stroke="#1e293b" stroke-width="4.5" stroke-linejoin="round"/>
  <text x="282" y="210" font-family="IBM Plex Mono, monospace" font-size="22" font-weight="700" fill="#1e293b">AND</text>

  <!-- NOT gate -->
  <polygon points="260,352 260,440 342,396" fill="#ffffff" stroke="#1e293b" stroke-width="4.5" stroke-linejoin="round"/>
  <circle cx="354" cy="396" r="11" fill="#ffffff" stroke="#1e293b" stroke-width="4.5"/>
  <text x="271" y="403" font-family="IBM Plex Mono, monospace" font-size="16" font-weight="700" fill="#1e293b">NOT</text>

  <!-- Wires to OR gate -->
  <polyline points="386,201 445,201 445,274 505,274" fill="none" stroke="#1e293b" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
  <polyline points="365,396 445,396 445,326 505,326" fill="none" stroke="#1e293b" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>

  <!-- OR gate -->
  <path d="M 492 242 Q 524 300 492 358 Q 565 358 616 300 Q 565 242 492 242 Z" fill="#ffffff" stroke="#1e293b" stroke-width="4.5" stroke-linejoin="round"/>
  <text x="536" y="308" font-family="IBM Plex Mono, monospace" font-size="22" font-weight="700" fill="#1e293b">OR</text>

  <!-- Output Y -->
  <line x1="616" y1="300" x2="694" y2="300" stroke="#1e293b" stroke-width="4" stroke-linecap="round"/>
  <text x="708" y="310" font-family="IBM Plex Mono, monospace" font-size="32" font-weight="700" fill="#0f172a">Y</text>
</svg>`;

export const SAMPLE_PROBLEMS: SampleProblem[] = [
  {
    id: "flowchart-sum",
    mode: "flowchart",
    title: "Sum of 1 to N Loop",
    subtitle: "Accumulator loop with counter increment and termination check",
    paperType: "Ruled notebook · Ink pen",
    imageUrl: "/src/assets/images/sample_flowchart_sum_1797265526226.jpg",
  },
  {
    id: "flowchart-max",
    mode: "flowchart",
    title: "Largest of Two Numbers",
    subtitle: "Conditional branching flowchart comparing inputs A and B",
    paperType: "Lined pad · Black ink",
    imageUrl: "/src/assets/images/sample_flowchart_max_1797265526255.jpg",
  },
  {
    id: "logic-half-adder",
    mode: "logic",
    title: "Half Adder (XOR + AND)",
    subtitle: "Two-input binary adder with Sum (S) and Carry (C) outputs",
    paperType: "Engineering grid · Ink pen",
    imageUrl: "/src/assets/images/sample_circuit_half_adder_1797265529019.jpg",
  },
  {
    id: "logic-three-input",
    mode: "logic",
    title: "3-Input Combinational Gate",
    subtitle: "AND + NOT + OR network with inputs A, B, C and output Y",
    paperType: "Engineering grid · Schematic",
    svgMarkup: THREE_INPUT_CIRCUIT_SVG,
  },
];

export function getSamplePreviewUrl(sample: SampleProblem): string {
  if (sample.imageUrl) {
    return sample.imageUrl;
  }
  if (sample.svgMarkup) {
    return `data:image/svg+xml;utf8,${encodeURIComponent(sample.svgMarkup)}`;
  }
  return "";
}

export async function loadSampleImageData(
  sample: SampleProblem
): Promise<{ dataUrl: string; mimeType: string }> {
  if (sample.imageUrl) {
    const response = await fetch(sample.imageUrl);
    if (!response.ok) {
      throw new Error("Could not load sample diagram image.");
    }
    const blob = await response.blob();
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string") {
          resolve(reader.result);
        } else {
          reject(new Error("Failed to read sample image data."));
        }
      };
      reader.onerror = () => reject(new Error("Failed to read sample image."));
      reader.readAsDataURL(blob);
    });
    return {
      dataUrl,
      mimeType: blob.type || "image/jpeg",
    };
  }

  if (sample.svgMarkup) {
    const svgBlob = new Blob([sample.svgMarkup], {
      type: "image/svg+xml;charset=utf-8",
    });
    const url = URL.createObjectURL(svgBlob);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = () =>
          reject(new Error("Failed to render sample circuit diagram."));
        image.src = url;
      });
      const canvas = document.createElement("canvas");
      canvas.width = 800;
      canvas.height = 600;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Canvas context unavailable.");
      }
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const pngDataUrl = canvas.toDataURL("image/png");
      return { dataUrl: pngDataUrl, mimeType: "image/png" };
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  throw new Error("Sample problem has no image source.");
}
