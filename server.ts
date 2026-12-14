import express from "express";
import type { Request, Response } from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import {
  GoogleGenAI,
  ThinkingLevel,
  Type,
  type GenerateContentResponse,
  type Schema,
} from "@google/genai";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY is not configured. Please add your key in Settings > Secrets."
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

const flowchartSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    title: {
      type: Type.STRING,
      description:
        "Short descriptive title for the algorithm shown in the flowchart.",
    },
    plainEnglishExplanation: {
      type: Type.STRING,
      description:
        "Clear, student-friendly explanation of the algorithm in plain English, describing inputs, conditions, loops, and output.",
    },
    steps: {
      type: Type.ARRAY,
      description:
        "Ordered list of flowchart blocks read from the image from Start to End.",
      items: {
        type: Type.OBJECT,
        properties: {
          shape: {
            type: Type.STRING,
            description:
              "Standard flowchart shape name: Oval / Terminator, Parallelogram / Input-Output, Rectangle / Process, or Diamond / Decision.",
          },
          label: {
            type: Type.STRING,
            description: "Exact text written inside the flowchart shape.",
          },
          role: {
            type: Type.STRING,
            description: "Brief summary of what this step does in the algorithm.",
          },
        },
        required: ["shape", "label", "role"],
      },
    },
    cCode: {
      type: Type.STRING,
      description:
        "Clean, compilable, idiomatic ANSI/C99 code implementing the flowchart with helpful inline comments and #include <stdio.h>.",
    },
    sampleIO: {
      type: Type.ARRAY,
      description:
        "2 or 3 concrete sample input/output runs illustrating normal and edge cases.",
      items: {
        type: Type.OBJECT,
        properties: {
          input: {
            type: Type.STRING,
            description: "Sample standard input provided to the program.",
          },
          output: {
            type: Type.STRING,
            description: "Expected standard output printed by the program.",
          },
          walkthrough: {
            type: Type.STRING,
            description: "Brief step-by-step trace explaining how input leads to output.",
          },
        },
        required: ["input", "output", "walkthrough"],
      },
    },
    confidenceNote: {
      type: Type.STRING,
      description:
        "Empty string if every label and arrow is clearly legible, otherwise a brief note about any ambiguous handwriting or assumed arrow direction.",
    },
  },
  required: [
    "title",
    "plainEnglishExplanation",
    "steps",
    "cCode",
    "sampleIO",
    "confidenceNote",
  ],
};

const logicCircuitSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    title: {
      type: Type.STRING,
      description: "Short descriptive name for the digital logic circuit.",
    },
    inputs: {
      type: Type.ARRAY,
      description: "Ordered list of input variable names (e.g. A, B, C).",
      items: { type: Type.STRING },
    },
    outputs: {
      type: Type.ARRAY,
      description: "Ordered list of final output variable names (e.g. Y or S, C).",
      items: { type: Type.STRING },
    },
    gates: {
      type: Type.ARRAY,
      description:
        "Every logic gate identified in the drawing (AND, OR, NOT, XOR, NAND, NOR, XNOR).",
      items: {
        type: Type.OBJECT,
        properties: {
          gateType: {
            type: Type.STRING,
            description: "Gate type: AND, OR, NOT, XOR, NAND, NOR, or XNOR.",
          },
          inputs: {
            type: Type.ARRAY,
            description: "Input signals or intermediate expressions entering this gate.",
            items: { type: Type.STRING },
          },
          output: {
            type: Type.STRING,
            description: "Output signal name or intermediate expression produced by this gate.",
          },
          note: {
            type: Type.STRING,
            description: "Brief description of this gate's role in the circuit.",
          },
        },
        required: ["gateType", "inputs", "output", "note"],
      },
    },
    rawExpression: {
      type: Type.STRING,
      description:
        "Direct unsimplified Boolean expression(s) traced from inputs to outputs using standard algebraic notation.",
    },
    simplifiedExpression: {
      type: Type.STRING,
      description:
        "Simplified Boolean expression(s) in standard algebraic form (e.g. Y = A·B + C' or S = A ⊕ B, C = A·B).",
    },
    simplificationSteps: {
      type: Type.ARRAY,
      description:
        "Step-by-step Boolean algebra simplification steps, or confirmation if already minimal.",
      items: { type: Type.STRING },
    },
    markdownTruthTable: {
      type: Type.STRING,
      description:
        "Complete GitHub-flavored Markdown truth table covering all 2^n input combinations in ascending binary order (0 and 1).",
    },
    tableHeaders: {
      type: Type.ARRAY,
      description:
        "Column header labels matching the truth table columns (inputs first, then outputs).",
      items: { type: Type.STRING },
    },
    tableRows: {
      type: Type.ARRAY,
      description:
        "All 2^n rows in ascending binary counting order, with each cell as '0' or '1'.",
      items: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
      },
    },
    explanation: {
      type: Type.STRING,
      description:
        "Clear plain-English summary of how the circuit works and what logic function it implements.",
    },
    confidenceNote: {
      type: Type.STRING,
      description:
        "Empty string if every gate symbol, inversion bubble, and wire junction is clear, otherwise a brief note about any assumed connections.",
    },
  },
  required: [
    "title",
    "inputs",
    "outputs",
    "gates",
    "rawExpression",
    "simplifiedExpression",
    "simplificationSteps",
    "markdownTruthTable",
    "tableHeaders",
    "tableRows",
    "explanation",
    "confidenceNote",
  ],
};

function sanitizeBase64(dataUrlOrBase64: string): {
  base64: string;
  detectedMimeType?: string;
} {
  const match = /^data:([^;]+);base64,(.+)$/s.exec(dataUrlOrBase64.trim());
  if (match) {
    return {
      detectedMimeType: match[1],
      base64: match[2].replace(/\s+/g, ""),
    };
  }
  return {
    base64: dataUrlOrBase64.replace(/\s+/g, ""),
  };
}

function getFriendlyError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  const lower = raw.toLowerCase();

  if (lower.includes("gemini_api_key")) {
    return { status: 500, message: raw };
  }
  if (lower.includes("permission_denied") || lower.includes("403")) {
    return {
      status: 403,
      message:
        "Gemini API access was denied. Please check your API key in Settings > Secrets.",
    };
  }
  if (lower.includes("api_key_invalid") || lower.includes("api key not valid")) {
    return {
      status: 400,
      message:
        "The configured Gemini API key is invalid. Please update it in Settings > Secrets.",
    };
  }
  if (lower.includes("resource_exhausted") || lower.includes("429")) {
    return {
      status: 429,
      message:
        "Gemini API rate limit or quota reached. Please wait a moment and try again.",
    };
  }
  if (lower.includes("not_found") || lower.includes("404")) {
    return {
      status: 404,
      message:
        "The requested Gemini model endpoint was not found. Please verify model availability.",
    };
  }
  return {
    status: 500,
    message: raw || "Failed to analyze the diagram. Please try again.",
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "15mb" }));

  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post("/api/analyze", async (req: Request, res: Response) => {
    try {
      const body = req.body as {
        imageBase64?: string;
        mimeType?: string;
        mode?: string;
      };

      if (!body.imageBase64 || typeof body.imageBase64 !== "string") {
        res.status(400).json({ error: "Please provide a diagram image." });
        return;
      }

      if (body.mode !== "flowchart" && body.mode !== "logic") {
        res
          .status(400)
          .json({ error: "Mode must be either 'flowchart' or 'logic'." });
        return;
      }

      const { base64, detectedMimeType } = sanitizeBase64(body.imageBase64);
      const mimeType =
        detectedMimeType ||
        (typeof body.mimeType === "string" && body.mimeType.startsWith("image/")
          ? body.mimeType
          : "image/jpeg");

      const ai = getAiClient();

      const imagePart = {
        inlineData: {
          mimeType,
          data: base64,
        },
      };

      if (body.mode === "flowchart") {
        const promptText =
          "Analyze this hand-drawn or photographed programming flowchart. " +
          "1) Carefully read every shape (oval start/end, parallelogram input/output, rectangle process, diamond decision) and trace all directed arrows including Yes/No or True/False loop branches. " +
          "2) Explain the algorithm clearly in plain English for a computer science student. " +
          "3) Generate clean, idiomatic, well-commented C code (#include <stdio.h>, int main(void)) that accurately implements the flowchart logic, handling inputs with scanf and outputs with printf. " +
          "4) Provide 2-3 realistic sample input/output traces.";

        const response: GenerateContentResponse =
          await ai.models.generateContent({
            model: "gemini-4-hydrogen",
            contents: { parts: [imagePart, { text: promptText }] },
            config: {
              systemInstruction:
                "You are an expert computer science tutor specializing in reading hand-drawn student flowcharts and converting them into clear explanations and clean, bug-free, well-commented C code. Always follow the exact control flow arrows in the image. If an image does not contain a recognizable flowchart, explain what is visible in plainEnglishExplanation and note it in confidenceNote.",
              responseMimeType: "application/json",
              responseSchema: flowchartSchema,
              thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
            },
          });

        const parsed = JSON.parse((response.text ?? "{}").trim());
        res.json({ mode: "flowchart", ...parsed });
        return;
      }

      const promptText =
        "Analyze this hand-drawn or photographed digital logic circuit diagram. " +
        "1) Identify every input label, output label, wire junction (dot vs crossing), inversion bubble, and logic gate (AND, OR, NOT, XOR, NAND, NOR, XNOR). " +
        "2) Write the direct unsimplified Boolean expression(s) traced from the gates, then simplify using Boolean algebra laws into the cleanest simplified Boolean expression(s). " +
        "3) Build a complete truth table covering all 2^n binary input combinations in ascending order (00..0 to 11..1), returning both a complete GitHub-flavored Markdown truth table in markdownTruthTable and matching tableHeaders + tableRows arrays.";

      const response: GenerateContentResponse = await ai.models.generateContent(
        {
          model: "gemini-4-hydrogen",
          contents: { parts: [imagePart, { text: promptText }] },
          config: {
            systemInstruction:
              "You are an expert digital logic and computer engineering tutor. Inspect gate shapes, double-curved XOR backs, D-shaped AND gates, curved OR gates, and output inversion bubbles carefully. Ensure every row of the truth table mathematically matches the circuit's Boolean expression. Format markdownTruthTable as a valid GitHub-flavored Markdown table using pipes (|) and header separator dashes (| --- |).",
            responseMimeType: "application/json",
            responseSchema: logicCircuitSchema,
            thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
          },
        }
      );

      const parsed = JSON.parse((response.text ?? "{}").trim());
      res.json({ mode: "logic", ...parsed });
    } catch (err) {
      const { status, message } = getFriendlyError(err);
      res.status(status).json({ error: message });
    }
  });

  const isProd = process.env.NODE_ENV === "production";
  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Notebook Scanner server listening on http://localhost:${PORT}`);
  });
}

startServer();
