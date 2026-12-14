export type ScannerMode = "flowchart" | "logic";

export interface FlowchartStep {
  shape: string;
  label: string;
  role: string;
}

export interface FlowchartSampleIO {
  input: string;
  output: string;
  walkthrough: string;
}

export interface FlowchartAnalysisResult {
  mode: "flowchart";
  title: string;
  plainEnglishExplanation: string;
  steps: FlowchartStep[];
  cCode: string;
  sampleIO: FlowchartSampleIO[];
  confidenceNote: string;
}

export interface LogicGateInfo {
  gateType: string;
  inputs: string[];
  output: string;
  note: string;
}

export interface LogicCircuitAnalysisResult {
  mode: "logic";
  title: string;
  inputs: string[];
  outputs: string[];
  gates: LogicGateInfo[];
  rawExpression: string;
  simplifiedExpression: string;
  simplificationSteps: string[];
  markdownTruthTable: string;
  tableHeaders: string[];
  tableRows: string[][];
  explanation: string;
  confidenceNote: string;
}

export type AnalysisResult =
  | FlowchartAnalysisResult
  | LogicCircuitAnalysisResult;
