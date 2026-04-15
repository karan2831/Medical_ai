import { AnalysisResult, MarkerResult, Severity } from './types';

const THRESHOLDS = {
  HEMOGLOBIN: { low: 12.0, high: 17.5 },
  WBC: { low: 4500, high: 11000 },
  RBC: { low: 4.5, high: 5.9 },
  PLATELETS: { low: 150000, high: 450000 },
};

export function analyzeCBC(values: any): AnalysisResult {
  const markers: MarkerResult[] = [
    {
      name: 'Hemoglobin',
      value: values.hemoglobin,
      unit: 'g/dL',
      ...getMarkerStatus(values.hemoglobin, THRESHOLDS.HEMOGLOBIN, 'Low protein/iron levels?', 'Healthy oxygen transport.'),
    },
    {
      name: 'White Blood Cell (WBC)',
      value: values.wbc,
      unit: 'cells/mcL',
      ...getMarkerStatus(values.wbc, THRESHOLDS.WBC, 'Possible immune response/infection.', 'Stable immune profile.'),
    },
    {
      name: 'Red Blood Cell (RBC)',
      value: values.rbc,
      unit: 'M/mcL',
      ...getMarkerStatus(values.rbc, THRESHOLDS.RBC, 'Anemia or dehydration possible.', 'Normal red cell count.'),
    },
    {
      name: 'Platelets',
      value: values.platelets,
      unit: 'cells/mcL',
      ...getMarkerStatus(values.platelets, THRESHOLDS.PLATELETS, 'Clotting risk or deficiency.', 'Healthy clotting factors.'),
    },
  ];

  const severityOrder: Severity[] = ['CRITICAL', 'ELEVATED', 'NORMAL'];
  const overallSeverity = severityOrder.find(s => markers.some(m => m.severity === s)) || 'NORMAL';

  return {
    reportType: 'cbc',
    overallSeverity,
    ...getAnalysisCopy(overallSeverity),
    confidence: 94,
    markers,
  };
}

function getMarkerStatus(v: number, bounds: { low: number; high: number }, badDesc: string, goodDesc: string) {
  if (v < bounds.low || v > bounds.high) {
    return { 
      status: v < bounds.low ? 'Low' : 'High', 
      severity: 'ELEVATED' as Severity, // Using ELEVATED for out of range generally
      description: badDesc 
    };
  }
  return { status: 'Normal', severity: 'NORMAL' as Severity, description: goodDesc };
}

function getAnalysisCopy(severity: Severity) {
  if (severity !== 'NORMAL') {
    return {
      headline: 'Hematological Shift Detected',
      badge: 'CBC VARIATION',
      summary: 'Your Complete Blood Count shows indices outside the reference range. This might indicate minor inflammation, hydration issues, or early signs of anemia.',
      recommendations: [
        'Review Iron and B12 intake.',
        'Ensure adequate hydration.',
        'Follow up with a clinician if persistent fatigue occurs.'
      ]
    };
  }

  return {
    headline: 'Stable Hematological Profile',
    badge: 'NORMAL CBC',
    summary: 'Your Complete Blood Count is entirely within stable medical reference ranges. Immune and oxygen-transport systems appear healthy.',
    recommendations: [
      'Maintain current nutrition.',
      'Routine annual screening.',
      'Stay hydrated.'
    ]
  };
}
