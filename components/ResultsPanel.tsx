'use client';

import { useState, useRef } from 'react';
import Link from 'next/link';
import { AnalysisResult } from '@/utils/medicalLogic';
import { useAuth } from '@/hooks/useAuth';
import { generateClinicalText, downloadClinicalPDF } from '@/utils/sharingUtils';
import styles from './ResultsPanel.module.css';

interface ResultsPanelProps {
  data: AnalysisResult;
  onSave: () => Promise<{ success?: boolean; error?: string }>;
}

const ResultsPanel = ({ data, onSave }: ResultsPanelProps) => {
  const { getDisplayName } = useAuth();
  const [saveStatus, setSaveStatus] = useState<'IDLE' | 'LOADING' | 'SUCCESS' | 'ERROR'>('IDLE');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  const feedbackTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const triggerFeedback = (msg: string) => {
    if (feedbackTimeoutRef.current) clearTimeout(feedbackTimeoutRef.current);
    setShareFeedback(msg);
    feedbackTimeoutRef.current = setTimeout(() => setShareFeedback(null), 3000);
  };

  const handleCopySummary = () => {
    const summary = generateClinicalText(data, getDisplayName());
    navigator.clipboard.writeText(summary);
    triggerFeedback('Clinical Summary Copied!');
  };

  const handleDownloadPDF = () => {
    downloadClinicalPDF(data, getDisplayName());
    triggerFeedback('PDF Report Generated');
  };

  const handleSave = async () => {
    setSaveStatus('LOADING');
    setErrorMessage(null);
    
    const result = await onSave();
    
    if (result.success) {
      setSaveStatus('SUCCESS');
    } else {
      setSaveStatus('ERROR');
      setErrorMessage(result.error || 'Failed to save');
    }
  };

  const getSeverityClass = (severity: string) => {
    switch (severity) {
      case 'CRITICAL': return styles.severityCritical;
      case 'ELEVATED': return styles.severityWarning;
      default: return styles.severityNormal;
    }
  };

  return (
    <section className={styles.resultsSection}>
      <div className="container">
        {/* Headline Insight */}
        <div className={styles.headlineWrapper}>
          <span className={`${styles.badge} ${getSeverityClass(data.overallSeverity)}`}>
            {data.badge}
          </span>
          <h2 className={styles.headlineTitle}>
            {data.headline}
          </h2>
        </div>

        {/* Global Summary Card */}
        <div className={`card-dominant card-highlight ${getSeverityClass(data.overallSeverity)}`}>
          <div className={styles.cardHeader}>
            <div className={styles.headerInfo}>
              <h3 className={styles.cardTitle}>Clinical Analysis</h3>
              <p className={styles.cardSubtitle}>
                Precision mapping from clinical databases
                <span className={styles.disclaimer}> • Live Integration Active</span>
              </p>
            </div>
            <div className={styles.scoreCircle}>
              <svg viewBox="0 0 36 36" className={styles.circularChart}>
                <path className={styles.circleBg} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                <path className={styles.circle} strokeDasharray={`${data.confidence}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                <text x="18" y="20.35" className={styles.percentage}>{data.confidence}%</text>
              </svg>
              <span className={styles.scoreLabel}>AI Accuracy</span>
            </div>
          </div>
          
          <div className={styles.summaryGrid}>
            <div className={styles.summaryText}>
              <p className={styles.analysisNote}>
                "{data.summary}"
              </p>
            </div>
            <div className={styles.quickActions}>
              {data.recommendations.map((rec, i) => (
                <div key={i} className={styles.actionItem}>
                  <span className={styles.actionIcon}>{i === 0 ? '⚡' : i === 1 ? '📅' : '🩺'}</span>
                  <span>{rec}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Dynamic Markers List */}
        <div className={styles.insightsGrid}>
          {data.markers.map((marker, i) => (
            <div key={i} className={styles.insightItem}>
              <div className={styles.insightHeader}>
                <div className={styles.insightTitleGroup}>
                  <h4 className={styles.insightTitle}>{marker.name}</h4>
                  <span className={`${styles.insightStatus} ${getSeverityClass(marker.severity)}`}>
                    {marker.status}
                  </span>
                </div>
                <span className={styles.insightValue}>
                  {marker.value} <small>{marker.unit}</small>
                </span>
              </div>
              <p className={styles.insightDesc}>{marker.description}</p>
            </div>
          ))}
        </div>

        {/* Sharing Actions */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', marginBottom: '48px' }}>
          <button 
            className="secondary-button" 
            onClick={handleCopySummary}
            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <span>📋</span> Copy Clinical Summary
          </button>
          <button 
            className="secondary-button" 
            onClick={handleDownloadPDF}
            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <span>📄</span> Download Dr-Friendly PDF
          </button>
          {shareFeedback && (
            <div className="animate-in" style={{ 
              position: 'fixed', 
              bottom: '40px', 
              left: '50%', 
              transform: 'translateX(-50%)',
              backgroundColor: 'var(--tertiary)',
              color: 'white',
              padding: '12px 24px',
              borderRadius: 'var(--radius-full)',
              fontWeight: 600,
              boxShadow: 'var(--shadow-lg)',
              zIndex: 1000
            }}>
              {shareFeedback}
            </div>
          )}
        </div>

        {/* Disclaimer & Trust */}
        <div className={styles.footerDisclaimer}>
          <p>
            <strong>Disclaimer:</strong> This system provides an AI-assisted interpretation based on clinical thresholds. 
            It does not constitute medical advice or a diagnosis. Always consult with a licensed medical professional 
            regarding critical health markers.
          </p>
        </div>

        {/* CTA Section */}
        <div className={styles.ctaWrapper}>
          <div className="glass">
            <div className={styles.ctaContent}>
              <h3 className={styles.ctaTitle}>Sync these insights to your clinical vault?</h3>
              <p className={styles.ctaDesc}>Monitor trends across all future scans and receive automated alerts for any significant shifts.</p>
              
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
                <button 
                  className="primary-button" 
                  onClick={handleSave}
                  disabled={saveStatus === 'LOADING' || saveStatus === 'SUCCESS'}
                >
                  {saveStatus === 'IDLE' && 'Save & Track Your Health'}
                  {saveStatus === 'LOADING' && 'Syncing with Vault...'}
                  {saveStatus === 'SUCCESS' && 'Report Saved Successfully!'}
                  {saveStatus === 'ERROR' && 'Retry Saving Report'}
                </button>
                
                {saveStatus === 'ERROR' && (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                    <p style={{ color: 'var(--error)', fontSize: '0.85rem', fontWeight: 600 }}>
                      {errorMessage}
                    </p>
                    {errorMessage?.includes('log in') && (
                      <Link href="/login" className="secondary-button" style={{ padding: '8px 16px', fontSize: '0.8rem' }}>
                        Go to Login
                      </Link>
                    )}
                  </div>
                )}
                
                {saveStatus === 'SUCCESS' && (
                  <p style={{ color: 'var(--tertiary)', fontSize: '0.85rem', fontWeight: 700 }}>
                    Visible in your Clinical Dashboard.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ResultsPanel;
