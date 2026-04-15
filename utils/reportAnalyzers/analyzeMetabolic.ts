import { AnalysisResult, MarkerResult, Severity } from './types';

const THRESHOLDS = {
  GLUCOSE: { healthy: 100, elevated: 125 },
  VITAMIN_D: { healthy: 30, critical: 20 },
  CRP: { healthy: 1.0, elevated: 3.0 },
};

export function analyzeMetabolic(values: any): AnalysisResult {
  const markers: MarkerResult[] = [
    {
      name: 'Glucose (Fasting)',
      value: values.glucose,
      unit: 'mg/dL',
      ...getGlucoseStatus(values.glucose),
    },
    {
      name: 'Vitamin D, 25-OH',
      value: values.vitD,
      unit: 'ng/mL',
      ...getVitDStatus(values.vitD),
    },
    {
      name: 'C-Reactive Protein',
      value: values.crp,
      unit: 'mg/L',
      ...getCRPStatus(values.crp),
    },
  ];

  const severityOrder: Severity[] = ['CRITICAL', 'ELEVATED', 'NORMAL'];
  const overallSeverity = severityOrder.find(s => markers.some(m => m.severity === s)) || 'NORMAL';

  return {
    reportType: 'metabolic',
    overallSeverity,
    ...getAnalysisCopy(overallSeverity),
    confidence: 96,
    markers,
  };
}

function getGlucoseStatus(v: number) {
  if (v > THRESHOLDS.GLUCOSE.elevated) return { status: 'Critical', severity: 'CRITICAL' as Severity, description: 'Diabetic range. Immediate consultation required.' };
  if (v >= THRESHOLDS.GLUCOSE.healthy) return { status: 'Elevated', severity: 'ELEVATED' as Severity, description: 'Pre-diabetic range. Monitor sugar intake.' };
  return { status: 'Normal', severity: 'NORMAL' as Severity, description: 'Within healthy clinical parameters.' };
}

function getVitDStatus(v: number) {
  if (v < THRESHOLDS.VITAMIN_D.critical) return { status: 'Critical', severity: 'CRITICAL' as Severity, description: 'Severe deficiency detected. Requires supplementation.' };
  if (v <= THRESHOLDS.VITAMIN_D.healthy) return { status: 'Low', severity: 'ELEVATED' as Severity, description: 'Insufficiency noted. Consider increased sun exposure or supplements.' };
  return { status: 'Normal', severity: 'NORMAL' as Severity, description: 'Optimal levels for bone and immune health.' };
}

function getCRPStatus(v: number) {
  if (v > THRESHOLDS.CRP.elevated) return { status: 'High', severity: 'CRITICAL' as Severity, description: 'Significant systemic inflammation detected.' };
  if (v >= THRESHOLDS.CRP.healthy) return { status: 'Elevated', severity: 'ELEVATED' as Severity, description: 'Average risk of inflammation noted.' };
  return { status: 'Normal', severity: 'NORMAL' as Severity, description: 'Normal inflammation markers.' };
}

function getAnalysisCopy(severity: Severity) {
  if (severity === 'CRITICAL') {
    return {
      headline: 'Metabolic Alert: Critical Indicators',
      badge: 'URGENT ALERT',
      summary: 'Our analysis identified markers within critical medical thresholds. Significant physiological stress is suggested.',
      recommendations: [
        'Schedule an urgent appointment with your physician.',
        'Review current medications and supplements.',
        'Monitor for secondary symptoms.'
      ]
    };
  }
  
  if (severity === 'ELEVATED') {
    return {
      headline: 'Metabolic Shifts Detected',
      badge: 'CLINICAL WARNING',
      summary: 'Several health markers are trending outside the optimal range. Early intervention is recommended.',
      recommendations: [
        'Lower glycemic dietary adjustments.',
        'Increase Vitamin D intake.',
        'Moderate physical activity.'
      ]
    };
  }

  return {
    headline: 'Optimal Metabolic Baseline',
    badge: 'STABLE PROFILE',
    summary: 'Your metabolic and inflammatory markers are within healthy clinical boundaries.',
    recommendations: [
      'Continue current dietary regimen.',
      'Routine follow-up in 6 months.',
      'Maintain hydration and sleep.'
    ]
  };
}
