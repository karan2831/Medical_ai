import { AnalysisResult, MarkerResult, Severity } from './types';

const THRESHOLDS = {
  CHOLESTEROL: { healthy: 200, high: 240 },
  LDL: { optimal: 100, high: 160 },
  HDL: { low: 40, ideal: 60 },
  TRIGLYCERIDES: { normal: 150, high: 200 },
};

export function analyzeLipid(values: any): AnalysisResult {
  const markers: MarkerResult[] = [
    {
      name: 'Total Cholesterol',
      value: values.cholesterol,
      unit: 'mg/dL',
      ...getCholesterolStatus(values.cholesterol),
    },
    {
      name: 'LDL (Bad Cholesterol)',
      value: values.ldl,
      unit: 'mg/dL',
      ...getLDLStatus(values.ldl),
    },
    {
      name: 'HDL (Good Cholesterol)',
      value: values.hdl,
      unit: 'mg/dL',
      ...getHDLStatus(values.hdl),
    },
    {
      name: 'Triglycerides',
      value: values.triglycerides,
      unit: 'mg/dL',
      ...getTrigStatus(values.triglycerides),
    },
  ];

  const severityOrder: Severity[] = ['CRITICAL', 'ELEVATED', 'NORMAL'];
  const overallSeverity = severityOrder.find(s => markers.some(m => m.severity === s)) || 'NORMAL';

  return {
    reportType: 'lipid',
    overallSeverity,
    ...getAnalysisCopy(overallSeverity),
    confidence: 97,
    markers,
  };
}

function getCholesterolStatus(v: number) {
  if (v > THRESHOLDS.CHOLESTEROL.high) return { status: 'High', severity: 'CRITICAL' as Severity, description: 'Increased risk of atherosclerosis.' };
  if (v >= THRESHOLDS.CHOLESTEROL.healthy) return { status: 'Borderline', severity: 'ELEVATED' as Severity, description: 'Watch saturated fat intake.' };
  return { status: 'Normal', severity: 'NORMAL' as Severity, description: 'Healthy cardiovascular marker.' };
}

function getLDLStatus(v: number) {
  if (v > THRESHOLDS.LDL.high) return { status: 'High', severity: 'CRITICAL' as Severity, description: 'Significant risk factor for cardiovascular events.' };
  if (v >= THRESHOLDS.LDL.optimal) return { status: 'Elevated', severity: 'ELEVATED' as Severity, description: 'Above optimal range. Monitor diet.' };
  return { status: 'Optimal', severity: 'NORMAL' as Severity, description: 'LDL is perfectly within range.' };
}

function getHDLStatus(v: number) {
  if (v < THRESHOLDS.HDL.low) return { status: 'Low', severity: 'CRITICAL' as Severity, description: 'Reduced protection against heart disease.' };
  if (v < THRESHOLDS.HDL.ideal) return { status: 'Acceptable', severity: 'NORMAL' as Severity, description: 'Good, but ideal is above 60.' };
  return { status: 'Ideal', severity: 'NORMAL' as Severity, description: 'High HDL provides protective advantages.' };
}

function getTrigStatus(v: number) {
  if (v > THRESHOLDS.TRIGLYCERIDES.high) return { status: 'High', severity: 'CRITICAL' as Severity, description: 'Risk of metabolic syndrome detected.' };
  if (v >= THRESHOLDS.TRIGLYCERIDES.normal) return { status: 'Borderline', severity: 'ELEVATED' as Severity, description: 'Consider low-carb adjustments.' };
  return { status: 'Normal', severity: 'NORMAL' as Severity, description: 'Normal fat levels in blood.' };
}

function getAnalysisCopy(severity: Severity) {
  if (severity === 'CRITICAL') {
    return {
      headline: 'Lipid Alert: Cardiovascular Risk Detected',
      badge: 'URGENT LIPID PROFILE',
      summary: 'Your lipid panel shows high levels of LDL or total cholesterol, alongside low HDL. This suggests an increased risk of arterial plaque buildup.',
      recommendations: [
        'Switch to a Mediterranean-style heart-healthy diet.',
        'Eliminate trans fats and reduce saturated fats.',
        'Increase cardiovascular exercise to 150 mins/week.'
      ]
    };
  }
  
  if (severity === 'ELEVATED') {
    return {
      headline: 'Lipid Variance: Monitor Cardiovascular Health',
      badge: 'LIPID WARNING',
      summary: 'Lipid markers are trending toward borderline levels. Modest lifestyle changes now can prevent future cardiovascular complications.',
      recommendations: [
        'Increase soluble fiber intake (oats, beans).',
        'Add omega-3 rich foods to your diet.',
        'Monitor weight and regular physical activity.'
      ]
    };
  }

  return {
    headline: 'Low Cardiovascular Risk Profile',
    badge: 'IDEAL LIPIDS',
    summary: 'Your lipid profile is excellent. Your LDL is optimal and your HDL provides significant protective benefit.',
    recommendations: [
      'Maintain current heart-healthy habits.',
      'Regular checkups once a year.',
      'Continue active lifestyle.'
    ]
  };
}
