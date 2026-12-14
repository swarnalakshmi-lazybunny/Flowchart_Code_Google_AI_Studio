import { useMemo, useState } from "react";
import { AlertCircle, Check, Copy } from "lucide-react";
import type { LogicCircuitAnalysisResult } from "../types";

interface LogicCircuitResultsProps {
  result: LogicCircuitAnalysisResult;
}

export function LogicCircuitResults({ result }: LogicCircuitResultsProps) {
  const [tableView, setTableView] = useState<"interactive" | "markdown">(
    "interactive"
  );
  const [copiedMarkdown, setCopiedMarkdown] = useState(false);
  const [testInputs, setTestInputs] = useState<Record<string, "0" | "1">>(() =>
    Object.fromEntries(result.inputs.map((inp) => [inp, "0"]))
  );

  // Reset interactive bit state if the analyzed inputs change
  const inputsKey = result.inputs.join(",");
  const activeBits = useMemo(() => {
    const map: Record<string, "0" | "1"> = {};
    for (const inp of result.inputs) {
      map[inp] = testInputs[inp] ?? "0";
    }
    return map;
  }, [inputsKey, result.inputs, testInputs]);

  const matchedRowIndex = useMemo(() => {
    if (!result.inputs.length || !result.tableRows.length) {
      return -1;
    }
    return result.tableRows.findIndex((row) =>
      result.inputs.every((inp, idx) => row[idx]?.trim() === activeBits[inp])
    );
  }, [result.inputs, result.tableRows, activeBits]);

  async function handleCopyMarkdown() {
    try {
      await navigator.clipboard.writeText(result.markdownTruthTable);
      setCopiedMarkdown(true);
      setTimeout(() => setCopiedMarkdown(false), 1800);
    } catch {
      // Clipboard fallback ignored if blocked
    }
  }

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

      {/* Circuit Overview */}
      <section aria-labelledby="circuit-title">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span>Logic Circuit Analysis</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{result.gates.length} gates</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            {result.inputs.length} inputs / {result.outputs.length} outputs
          </span>
        </div>
        <h3
          id="circuit-title"
          className="mt-1.5 text-xl font-semibold tracking-tight text-slate-900"
        >
          {result.title}
        </h3>
        <p className="mt-2.5 text-[15px] leading-relaxed text-slate-700">
          {result.explanation}
        </p>
      </section>

      <hr className="border-slate-200" />

      {/* Boolean Expressions */}
      <section aria-labelledby="boolean-heading">
        <h4
          id="boolean-heading"
          className="text-base font-semibold text-slate-900"
        >
          Simplified Boolean Expression
        </h4>

        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
            <div className="text-xs font-medium text-slate-500">
              Traced From Gates
            </div>
            <div className="mt-1.5 font-mono text-sm text-slate-800">
              {result.rawExpression}
            </div>
          </div>
          <div className="rounded-lg border border-[#1D4ED8]/25 bg-[#1D4ED8]/[0.04] p-4">
            <div className="text-xs font-medium text-[#1E40AF]">
              Simplified Form
            </div>
            <div className="mt-1.5 font-mono text-base font-semibold text-slate-900">
              {result.simplifiedExpression}
            </div>
          </div>
        </div>

        {result.simplificationSteps.length > 0 && (
          <ul className="mt-3 space-y-1.5 text-xs text-slate-600">
            {result.simplificationSteps.map((step, idx) => (
              <li key={idx} className="flex items-baseline gap-2">
                <span className="font-mono text-slate-400 tabular-nums">
                  {idx + 1}.
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <hr className="border-slate-200" />

      {/* Identified Gates */}
      <section aria-labelledby="gates-heading">
        <h4
          id="gates-heading"
          className="text-base font-semibold text-slate-900"
        >
          Identified Logic Gates
        </h4>
        <div className="mt-3 divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
          {result.gates.map((gate, idx) => (
            <div
              key={idx}
              className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="font-mono font-semibold text-slate-900">
                    {gate.gateType}
                  </span>
                  <span className="text-slate-300" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-mono text-xs text-slate-700">
                    Inputs: {gate.inputs.join(", ")} → Output: {gate.output}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-slate-600">{gate.note}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <hr className="border-slate-200" />

      {/* Truth Table & Markdown View */}
      <section aria-labelledby="truth-table-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h4
              id="truth-table-heading"
              className="text-base font-semibold text-slate-900"
            >
              Truth Table
            </h4>
            <p className="text-xs text-slate-500">
              Complete binary evaluation across all{" "}
              <span className="tabular-nums">{result.tableRows.length}</span>{" "}
              input states
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              className="flex items-center gap-1 rounded-lg bg-slate-100 p-1"
              role="tablist"
              aria-label="Truth table display mode"
            >
              <button
                type="button"
                role="tab"
                aria-selected={tableView === "interactive"}
                onClick={() => setTableView("interactive")}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  tableView === "interactive"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Interactive Table
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tableView === "markdown"}
                onClick={() => setTableView("markdown")}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  tableView === "markdown"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Markdown Source
              </button>
            </div>

            <button
              type="button"
              onClick={handleCopyMarkdown}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap shrink-0"
            >
              {copiedMarkdown ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy Markdown
                </>
              )}
            </button>
          </div>
        </div>

        {/* Interactive Signal Simulator */}
        {tableView === "interactive" && result.inputs.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-medium text-slate-600">
                Test Inputs:
              </span>
              {result.inputs.map((inp) => {
                const isHigh = activeBits[inp] === "1";
                return (
                  <button
                    key={inp}
                    type="button"
                    onClick={() =>
                      setTestInputs((prev) => ({
                        ...prev,
                        [inp]: isHigh ? "0" : "1",
                      }))
                    }
                    className={`inline-flex min-h-9 items-center gap-2 rounded-lg border px-3 py-1.5 font-mono text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      isHigh
                        ? "border-[#1D4ED8] bg-[#1D4ED8] text-white"
                        : "border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    <span>{inp}</span>
                    <span>=</span>
                    <span className="tabular-nums">{isHigh ? "1" : "0"}</span>
                  </button>
                );
              })}
            </div>

            {matchedRowIndex >= 0 && (
              <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
                <span className="text-slate-500">Output:</span>
                {result.outputs.map((outName, idx) => {
                  const val =
                    result.tableRows[matchedRowIndex]?.[
                      result.inputs.length + idx
                    ] ?? "0";
                  const isHigh = val.trim() === "1";
                  return (
                    <span
                      key={outName}
                      className={`font-semibold tabular-nums ${
                        isHigh ? "text-emerald-700" : "text-slate-700"
                      }`}
                    >
                      {outName} = {val} ({isHigh ? "HIGH" : "LOW"})
                    </span>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {tableView === "interactive" ? (
          <div className="mt-3 overflow-x-auto rounded-lg border border-slate-200 bg-white">
            <table className="w-full border-collapse text-left font-mono text-sm tabular-nums">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs text-slate-600">
                  {result.tableHeaders.map((header, idx) => (
                    <th
                      key={idx}
                      className={`px-4 py-2.5 font-semibold ${
                        idx === result.inputs.length
                          ? "border-l border-slate-200"
                          : ""
                      }`}
                    >
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {result.tableRows.map((row, rIdx) => {
                  const isMatched = rIdx === matchedRowIndex;
                  return (
                    <tr
                      key={rIdx}
                      onClick={() => {
                        const updated: Record<string, "0" | "1"> = {};
                        result.inputs.forEach((inp, i) => {
                          updated[inp] = row[i]?.trim() === "1" ? "1" : "0";
                        });
                        setTestInputs(updated);
                      }}
                      className={`cursor-pointer transition-colors ${
                        isMatched
                          ? "bg-[#1D4ED8]/[0.07]"
                          : "hover:bg-slate-50"
                      }`}
                    >
                      {row.map((cell, cIdx) => {
                        const isOutputCol = cIdx >= result.inputs.length;
                        const isOne = cell.trim() === "1";
                        return (
                          <td
                            key={cIdx}
                            className={`px-4 py-2.5 ${
                              cIdx === result.inputs.length
                                ? "border-l border-slate-200"
                                : ""
                            } ${
                              isOutputCol
                                ? isOne
                                  ? "font-semibold text-emerald-700"
                                  : "text-slate-500"
                                : "text-slate-800"
                            }`}
                          >
                            {cell}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="mt-3 overflow-x-auto rounded-lg border border-slate-800 bg-[#0F172A] p-4">
            <pre className="font-mono text-[13px] leading-6 text-slate-100">
              <code>{result.markdownTruthTable}</code>
            </pre>
          </div>
        )}
      </section>
    </div>
  );
}
