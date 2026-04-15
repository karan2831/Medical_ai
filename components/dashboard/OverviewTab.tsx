'use client';

import { useState, useEffect, useRef } from 'react';
import { supabase } from '@/utils/supabase';
import { useAuth } from '@/hooks/useAuth';
import { formatRelativeTime } from '@/utils/dateUtils';
import { generateClinicalText, downloadClinicalPDF } from '@/utils/sharingUtils';
import styles from '../../app/dashboard/Dashboard.module.css';

interface HistoryItemProps {
  title: string;
  time: string;
  confidence: string;
  severity: string;
  onCopy: () => void;
  onDownload: () => void;
}

function HistoryItem({ title, time, confidence, severity, onCopy, onDownload }: HistoryItemProps) {
  const getSeverityColor = (sev: string) => {
    switch (sev) {
      case 'CRITICAL': return 'var(--error)';
      case 'ELEVATED': return 'var(--warning)';
      default: return 'var(--tertiary)';
    }
  };

  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'space-between', 
      alignItems: 'center', 
      padding: '24px', 
      backgroundColor: 'var(--surface-lowest)', 
      borderRadius: 'var(--radius-lg)',
      border: '1px solid var(--surface-high)',
      transition: 'transform 0.2s ease',
      cursor: 'default'
    }}
    >
      <div>
        <h4 style={{ marginBottom: '4px' }}>{title}</h4>
        <p style={{ fontSize: '0.85rem', opacity: 0.5 }}>{time}</p>
      </div>
      
      <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button 
            onClick={onCopy}
            title="Copy Clinical Summary"
            style={{ padding: '8px', background: 'var(--surface-high)', border: 'none', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '1.2rem' }}
          >
            📋
          </button>
          <button 
            onClick={onDownload}
            title="Download PDF Report"
            style={{ padding: '8px', background: 'var(--surface-high)', border: 'none', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '1.2rem' }}
          >
            📄
          </button>
        </div>
        
        <div style={{ textAlign: 'right', minWidth: '100px' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, opacity: 0.5 }}>AI CONFIDENCE</div>
          <div style={{ fontSize: '1.1rem', fontWeight: 800, color: getSeverityColor(severity) }}>{confidence}%</div>
        </div>
      </div>
    </div>
  );
}

interface TrendCardProps {
  label: string;
  current: number;
  previous: number;
  unit: string;
  isPositiveGood: boolean; // True for Vit D, False for Glucose/CRP
}

function TrendCard({ label, current, previous, unit, isPositiveGood }: TrendCardProps) {
  const diff = current - previous;
  const percentChange = ((diff / previous) * 100).toFixed(1);
  const isUp = current > previous;
  const isNeutral = current === previous;
  
  // Logic to determine if the trend is "Healthy"
  let isHealthy = false;
  if (isNeutral) isHealthy = true;
  else if (isPositiveGood) isHealthy = isUp;
  else isHealthy = !isUp;

  return (
    <div className="glass" style={{ padding: '24px', borderRadius: 'var(--radius-lg)', flex: 1 }}>
      <div style={{ fontSize: '0.8rem', fontWeight: 700, opacity: 0.5, textTransform: 'uppercase', marginBottom: '12px' }}>
        {label}
      </div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginBottom: '4px' }}>
        <span style={{ fontSize: '1.8rem', fontWeight: 800 }}>{current}</span>
        <span style={{ fontSize: '0.85rem', opacity: 0.5 }}>{unit}</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem' }}>
        {isNeutral ? (
          <span style={{ color: 'var(--on-surface)', opacity: 0.5 }}>Stable</span>
        ) : (
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '4px',
            color: isHealthy ? 'var(--tertiary)' : 'var(--error)',
            fontWeight: 600
          }}>
            <span>{isUp ? '↑' : '↓'}</span>
            <span>{Math.abs(Number(percentChange))}%</span>
          </div>
        )}
        <span style={{ opacity: 0.3 }}>|</span>
        <span style={{ opacity: 0.5, fontSize: '0.8rem' }}>Prev: {previous}</span>
      </div>
    </div>
  );
}

export default function OverviewTab() {
  const { user, getDisplayName } = useAuth();
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);
  const feedbackTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const triggerFeedback = (msg: string) => {
    if (feedbackTimeoutRef.current) clearTimeout(feedbackTimeoutRef.current);
    setFeedback(msg);
    feedbackTimeoutRef.current = setTimeout(() => setFeedback(null), 3000);
  };

  useEffect(() => {
    if (user) {
      fetchHistory();
    }
  }, [user]);

  const fetchHistory = async () => {
    try {
      const { data, error } = await supabase
        .from('reports')
        .select('*')
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setReports(data || []);
    } catch (err) {
      console.error('Error fetching history:', err);
    } finally {
      setLoading(false);
    }
  };

  const getReportTitle = (type: string) => {
    switch (type) {
      case 'blood': return 'Blood Analysis Report';
      case 'mri': return 'Magnetic Resonance Imaging';
      case 'ct': return 'Computed Tomography Scan';
      default: return 'Clinical Analysis';
    }
  };

  // Extract trend data
  const hasTrends = reports.length >= 2;
  const currentData = hasTrends ? reports[0].data : null;
  const prevData = hasTrends ? reports[1].data : null;

  return (
    <div className={styles.tabContent}>
      {/* Global Metrics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px', marginBottom: '48px' }}>
        <div className="glass" style={{ padding: '24px', borderRadius: 'var(--radius-lg)' }}>
          <span style={{ fontSize: '0.8rem', fontWeight: 700, opacity: 0.5, textTransform: 'uppercase' }}>System Reliability</span>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--primary)', margin: '8px 0' }}>99.8%</div>
        </div>
        <div className="glass" style={{ padding: '24px', borderRadius: 'var(--radius-lg)' }}>
          <span style={{ fontSize: '0.8rem', fontWeight: 700, opacity: 0.5, textTransform: 'uppercase' }}>Available Scans</span>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--primary)', margin: '8px 0' }}>
            {loading ? '...' : String(reports.length).padStart(2, '0')} Files
          </div>
        </div>
        <div className="glass" style={{ padding: '24px', borderRadius: 'var(--radius-lg)' }}>
          <span style={{ fontSize: '0.8rem', fontWeight: 700, opacity: 0.5, textTransform: 'uppercase' }}>Secure Storage</span>
          <div style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--on-surface)', margin: '8px 0' }}>Clinical Vault</div>
        </div>
      </div>

      {/* Health Trends Comparison */}
      <div style={{ marginBottom: '48px' }}>
        <h3 style={{ marginBottom: '24px' }}>Clinical Health Trends</h3>
        {loading ? (
          <div style={{ height: '140px' }} className="glass-loading"></div>
        ) : hasTrends ? (
          <div style={{ display: 'flex', gap: '24px' }}>
            <TrendCard 
              label="Glucose Levels" 
              current={currentData.glucose} 
              previous={prevData.glucose} 
              unit="mg/dL" 
              isPositiveGood={false} 
            />
            <TrendCard 
              label="Vitamin D" 
              current={currentData.vitD} 
              previous={prevData.vitD} 
              unit="ng/mL" 
              isPositiveGood={true} 
            />
            <TrendCard 
              label="CRP (Inflammation)" 
              current={currentData.crp} 
              previous={prevData.crp} 
              unit="mg/L" 
              isPositiveGood={false} 
            />
          </div>
        ) : (
          <div className="glass" style={{ padding: '32px', textAlign: 'center', opacity: 0.7 }}>
            <p style={{ fontWeight: 600, marginBottom: '4px' }}>Trend Analysis Limited</p>
            <p style={{ fontSize: '0.85rem' }}>Upload your next clinical report to see physiological shifts over time.</p>
          </div>
        )}
      </div>

      {/* History List */}
      <h3 style={{ marginBottom: '24px' }}>My Health History</h3>
      
      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px', opacity: 0.5 }}>Synchronizing with clinical vault...</div>
      ) : reports.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {reports.map((report) => (
            <HistoryItem 
              key={report.id}
              title={getReportTitle(report.report_type)} 
              time={`Analyzed ${formatRelativeTime(report.created_at)}`} 
              confidence={report.result?.confidence || '90'}
              severity={report.result?.overallSeverity || 'NORMAL'}
              onCopy={() => {
                const text = generateClinicalText(report.result, getDisplayName());
                navigator.clipboard.writeText(text);
                triggerFeedback('Clinical Summary Copied!');
              }}
              onDownload={() => {
                downloadClinicalPDF(report.result, getDisplayName());
                triggerFeedback('PDF Report Generated');
              }}
            />
          ))}
        </div>
      ) : (
        <div className="glass" style={{ textAlign: 'center', padding: '60px 40px', borderRadius: 'var(--radius-lg)' }}>
          <div style={{ fontSize: '3rem', marginBottom: '16px' }}>📂</div>
          <h4 style={{ marginBottom: '8px' }}>No clinical history found</h4>
          <p style={{ opacity: 0.6, maxWidth: '400px', margin: '0 auto 24px' }}>
            Upload your first medical report on the landing page to start tracking your health trends.
          </p>
        </div>
      )}

      {feedback && (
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
          {feedback}
        </div>
      )}
    </div>
  );
}
