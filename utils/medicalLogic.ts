import { analyzeMetabolic } from './reportAnalyzers/analyzeMetabolic';
import { analyzeCBC } from './reportAnalyzers/analyzeCBC';
import { analyzeLipid } from './reportAnalyzers/analyzeLipid';
import { AnalysisResult } from './reportAnalyzers/types';

export type { AnalysisResult, MarkerResult, Severity } from './reportAnalyzers/types';

/**
 * Universal Medical Report Logic Coordinator
 * Detects report types and routes to specialized analyzers
 */
export function analyzeReport(extractedText: string, rawValues: any): AnalysisResult {
  const text = extractedText.toUpperCase();
  
  // 1. Detection Logic
  const isLipid = text.includes('LIPID') || text.includes('CHOLESTEROL') || text.includes('HDL') || text.includes('LDL');
  const isCBC = text.includes('CBC') || text.includes('HEMOGLOBIN') || text.includes('WBC') || text.includes('WHITE BLOOD');
  
  // 2. Routing Logic
  if (isLipid) {
    return analyzeLipid(rawValues);
  }
  
  if (isCBC) {
    return analyzeCBC(rawValues);
  }

  // Fallback to metabolic/general blood analysis
  return analyzeMetabolic(rawValues);
}
