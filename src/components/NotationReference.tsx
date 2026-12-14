export function NotationReference() {
  return (
    <section
      id="reference"
      className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8"
      aria-labelledby="reference-heading"
    >
      <div className="max-w-2xl">
        <h2
          id="reference-heading"
          className="text-2xl font-semibold tracking-tight text-slate-900"
        >
          Notebook Symbol &amp; Gate Guide
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Draw clear shapes and labeled input wires in pen or pencil. The
          scanner recognizes standard flowchart blocks and IEEE digital logic
          gate symbols.
        </p>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        {/* Flowchart Shapes */}
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h3 className="text-base font-semibold text-slate-900">
            Flowchart Shapes
          </h3>
          <div className="mt-4 divide-y divide-slate-100">
            <div className="flex items-center gap-4 py-3 first:pt-0">
              <svg
                viewBox="0 0 88 44"
                className="h-10 w-20 shrink-0 text-slate-800"
                aria-hidden="true"
              >
                <rect
                  x="6"
                  y="6"
                  width="76"
                  height="32"
                  rx="16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                />
              </svg>
              <div>
                <div className="text-sm font-medium text-slate-900">
                  Terminator (Oval)
                </div>
                <p className="text-xs text-slate-600">
                  Marks START, STOP, or END points of the algorithm.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 py-3">
              <svg
                viewBox="0 0 88 44"
                className="h-10 w-20 shrink-0 text-slate-800"
                aria-hidden="true"
              >
                <polygon
                  points="18,7 82,7 70,37 6,37"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
              </svg>
              <div>
                <div className="text-sm font-medium text-slate-900">
                  Input / Output (Parallelogram)
                </div>
                <p className="text-xs text-slate-600">
                  Reads user variables (INPUT, READ) or displays results
                  (PRINT).
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 py-3">
              <svg
                viewBox="0 0 88 44"
                className="h-10 w-20 shrink-0 text-slate-800"
                aria-hidden="true"
              >
                <rect
                  x="8"
                  y="7"
                  width="72"
                  height="30"
                  rx="2"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                />
              </svg>
              <div>
                <div className="text-sm font-medium text-slate-900">
                  Process (Rectangle)
                </div>
                <p className="text-xs text-slate-600">
                  Arithmetic assignments, variable updates, and loop counters.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 py-3 last:pb-0">
              <svg
                viewBox="0 0 88 44"
                className="h-10 w-20 shrink-0 text-slate-800"
                aria-hidden="true"
              >
                <polygon
                  points="44,4 82,22 44,40 6,22"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
              </svg>
              <div>
                <div className="text-sm font-medium text-slate-900">
                  Decision (Diamond)
                </div>
                <p className="text-xs text-slate-600">
                  Boolean condition branching into YES/True and NO/False paths.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Logic Gates */}
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h3 className="text-base font-semibold text-slate-900">
            Digital Logic Gates
          </h3>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex items-center gap-3 rounded-lg border border-slate-100 bg-slate-50/70 p-3">
              <svg
                viewBox="0 0 72 40"
                className="h-9 w-16 shrink-0 text-slate-800"
                aria-hidden="true"
              >
                <line x1="2" y1="13" x2="18" y2="13" stroke="currentColor" strokeWidth="2" />
                <line x1="2" y1="27" x2="18" y2="27" stroke="currentColor" strokeWidth="2" />
                <path d="M18,7 L34,7 A13,13 0 0 1 34,33 L18,33 Z" fill="none" stroke="currentColor" strokeWidth="2.2" />
                <line x1="47" y1="20" x2="68" y2="20" stroke="currentColor" strokeWidth="2" />
              </svg>
              <div>
                <div className="font-mono text-xs font-semibold text-slate-900">
                  AND · A·B
                </div>
                <div className="text-xs text-slate-500">1 when all inputs 1</div>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-lg border border-slate-100 bg-slate-50/70 p-3">
              <svg
                viewBox="0 0 72 40"
                className="h-9 w-16 shrink-0 text-slate-800"
                aria-hidden="true"
              >
                <line x1="2" y1="13" x2="20" y2="13" stroke="currentColor" strokeWidth="2" />
                <line x1="2" y1="27" x2="20" y2="27" stroke="currentColor" strokeWidth="2" />
                <path d="M16,7 Q24,20 16,33 Q36,33 48,20 Q36,7 16,7 Z" fill="none" stroke="currentColor" strokeWidth="2.2" />
                <line x1="48" y1="20" x2="68" y2="20" stroke="currentColor" strokeWidth="2" />
              </svg>
              <div>
                <div className="font-mono text-xs font-semibold text-slate-900">
                  OR · A + B
                </div>
                <div className="text-xs text-slate-500">1 when any input 1</div>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-lg border border-slate-100 bg-slate-50/70 p-3">
              <svg
                viewBox="0 0 72 40"
                className="h-9 w-16 shrink-0 text-slate-800"
                aria-hidden="true"
              >
                <line x1="4" y1="20" x2="20" y2="20" stroke="currentColor" strokeWidth="2" />
                <polygon points="20,9 20,31 42,20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
                <circle cx="46" cy="20" r="3.5" fill="none" stroke="currentColor" strokeWidth="2.2" />
                <line x1="50" y1="20" x2="68" y2="20" stroke="currentColor" strokeWidth="2" />
              </svg>
              <div>
                <div className="font-mono text-xs font-semibold text-slate-900">
                  NOT · A&apos;
                </div>
                <div className="text-xs text-slate-500">Inverts single bit</div>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-lg border border-slate-100 bg-slate-50/70 p-3">
              <svg
                viewBox="0 0 72 40"
                className="h-9 w-16 shrink-0 text-slate-800"
                aria-hidden="true"
              >
                <line x1="2" y1="13" x2="17" y2="13" stroke="currentColor" strokeWidth="2" />
                <line x1="2" y1="27" x2="17" y2="27" stroke="currentColor" strokeWidth="2" />
                <path d="M13,7 Q20,20 13,33" fill="none" stroke="currentColor" strokeWidth="2.2" />
                <path d="M19,7 Q26,20 19,33 Q38,33 49,20 Q38,7 19,7 Z" fill="none" stroke="currentColor" strokeWidth="2.2" />
                <line x1="49" y1="20" x2="68" y2="20" stroke="currentColor" strokeWidth="2" />
              </svg>
              <div>
                <div className="font-mono text-xs font-semibold text-slate-900">
                  XOR · A ⊕ B
                </div>
                <div className="text-xs text-slate-500">1 when inputs differ</div>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-lg border border-slate-100 bg-slate-50/70 p-3">
              <svg
                viewBox="0 0 72 40"
                className="h-9 w-16 shrink-0 text-slate-800"
                aria-hidden="true"
              >
                <line x1="2" y1="13" x2="17" y2="13" stroke="currentColor" strokeWidth="2" />
                <line x1="2" y1="27" x2="17" y2="27" stroke="currentColor" strokeWidth="2" />
                <path d="M17,7 L31,7 A13,13 0 0 1 31,33 L17,33 Z" fill="none" stroke="currentColor" strokeWidth="2.2" />
                <circle cx="48" cy="20" r="3.5" fill="none" stroke="currentColor" strokeWidth="2.2" />
                <line x1="52" y1="20" x2="68" y2="20" stroke="currentColor" strokeWidth="2" />
              </svg>
              <div>
                <div className="font-mono text-xs font-semibold text-slate-900">
                  NAND · (A·B)&apos;
                </div>
                <div className="text-xs text-slate-500">Inverted AND output</div>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-lg border border-slate-100 bg-slate-50/70 p-3">
              <svg
                viewBox="0 0 72 40"
                className="h-9 w-16 shrink-0 text-slate-800"
                aria-hidden="true"
              >
                <line x1="2" y1="13" x2="18" y2="13" stroke="currentColor" strokeWidth="2" />
                <line x1="2" y1="27" x2="18" y2="27" stroke="currentColor" strokeWidth="2" />
                <path d="M14,7 Q22,20 14,33 Q33,33 44,20 Q33,7 14,7 Z" fill="none" stroke="currentColor" strokeWidth="2.2" />
                <circle cx="48" cy="20" r="3.5" fill="none" stroke="currentColor" strokeWidth="2.2" />
                <line x1="52" y1="20" x2="68" y2="20" stroke="currentColor" strokeWidth="2" />
              </svg>
              <div>
                <div className="font-mono text-xs font-semibold text-slate-900">
                  NOR · (A + B)&apos;
                </div>
                <div className="text-xs text-slate-500">Inverted OR output</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
