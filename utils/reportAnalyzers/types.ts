export type Severity = 'NORMAL' | 'ELEVATED' | 'CRITICAL';

export interface MarkerResult {
  name: string;
  value: number;
  unit: string;
  status: string;
  severity: Severity;
  description: string;
}

export interface AnalysisResult {
  reportType: 'metabolic' | 'cbc' | 'lipid';
  overallSeverity: Severity;
  headline: string;
  badge: string;
  summary: string;
  confidence: number;
  markers: MarkerResult[];
  recommendations: string[];
}
