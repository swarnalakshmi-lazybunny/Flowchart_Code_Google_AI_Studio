import { useState } from "react";
import { AlertCircle, Check, Copy, Download } from "lucide-react";
import type { FlowchartAnalysisResult } from "../types";

interface FlowchartResultsProps {
  result: FlowchartAnalysisResult;
}

export function FlowchartResults({ result }: FlowchartResultsProps) {
  const [copiedCode, setCopiedCode] = useState(false);

  async function handleCopyCode() {
    try {
      await navigator.clipboard.writeText(result.cCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // Clipboard fallback ignored if blocked
    }
  }

  function handleDownloadC() {
    const slug = result.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_|_$/g, "");
    const filename = `${slug || "flowchart_program"}.c`;
    const blob = new Blob([result.cCode], { type: "text/x-csrc;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  const codeLines = result.cCode.split("\n");

  return (
    <div className="space-y-8">
      {result.confidenceNote && result.confidenceNote.trim().length > 0 && (
        <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <div>
            <span className="font-semibold">Diagram Note: </span>
            <span>{result.confidenceNote}</span>
          </div>
        </div>
      )}

      {/* Algorithm Plain-English Explanation */}
      <section aria-labelledby="flowchart-title">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span>Flowchart Analysis</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{result.steps.length} blocks read</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            {result.sampleIO.length} sample traces
          </span>
        </div>
        <h3
          id="flowchart-title"
          className="mt-1.5 text-xl font-semibold tracking-tight text-slate-900"
        >
          {result.title}
        </h3>
        <p className="mt-2.5 text-[15px] leading-relaxed text-slate-700">
          {result.plainEnglishExplanation}
        </p>
      </section>

      <hr className="border-slate-200" />

      {/* Generated C Code */}
      <section aria-labelledby="c-code-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h4
              id="c-code-heading"
              className="text-base font-semibold text-slate-900"
            >
              Commented C Code
            </h4>
            <p className="text-xs text-slate-500">
              Standard C99 implementation matching the scanned control flow
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyCode}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap shrink-0"
            >
              {copiedCode ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy Code
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleDownloadC}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              Download .c
            </button>
          </div>
        </div>

        <div className="mt-3 overflow-x-auto rounded-lg border border-slate-800 bg-[#0F172A] p-4 text-[13px] leading-6 text-slate-100">
          <pre className="font-mono">
            <code>
              {codeLines.map((line, index) => (
                <div key={index} className="flex gap-4">
                  <span className="w-6 shrink-0 select-none text-right text-slate-500 tabular-nums">
                    {index + 1}
                  </span>
                  <span className="whitespace-pre">{line}</span>
                </div>
              ))}
            </code>
          </pre>
        </div>
      </section>

      <hr className="border-slate-200" />

      {/* Sample Input / Output */}
      <section aria-labelledby="sample-io-heading">
        <h4
          id="sample-io-heading"
          className="text-base font-semibold text-slate-900"
        >
          Sample Input &amp; Output
        </h4>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {result.sampleIO.map((sample, idx) => (
            <div
              key={idx}
              className="rounded-lg border border-slate-200 bg-slate-50/70 p-4"
            >
              <div className="text-xs font-medium text-slate-500 tabular-nums">
                Test Run {idx + 1}
              </div>
              <div className="mt-2.5 space-y-2 font-mono text-xs">
                <div>
                  <span className="text-slate-500">Input: </span>
                  <span className="font-medium text-slate-900">
                    {sample.input}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500">Output: </span>
                  <span className="font-semibold text-[#1D4ED8]">
                    {sample.output}
                  </span>
                </div>
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
                {sample.walkthrough}
              </p>
            </div>
          ))}
        </div>
      </section>

      <hr className="border-slate-200" />

      {/* Detected Flowchart Steps */}
      <section aria-labelledby="traced-steps-heading">
        <h4
          id="traced-steps-heading"
          className="text-base font-semibold text-slate-900"
        >
          Flowchart Steps Read
        </h4>
        <ol className="mt-3 divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
          {result.steps.map((step, idx) => (
            <li
              key={idx}
              className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
            >
              <div className="flex items-baseline gap-3">
                <span className="text-xs font-medium text-slate-400 tabular-nums">
                  {String(idx + 1).padStart(2, "0")}.
                </span>
                <div>
                  <span className="font-mono text-sm font-medium text-slate-900">
                    {step.label}
                  </span>
                  <p className="mt-0.5 text-xs text-slate-600">{step.role}</p>
                </div>
              </div>
              <span className="text-xs text-slate-500 sm:shrink-0">
                {step.shape}
              </span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
