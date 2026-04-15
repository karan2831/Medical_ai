'use client';

import { useState, useRef } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import UploadSection from '@/components/UploadSection';
import ProcessingState from '@/components/ProcessingState';
import ResultsPanel from '@/components/ResultsPanel';
import { analyzeReport, AnalysisResult } from '@/utils/medicalLogic';
import { supabase } from '@/utils/supabase';

type AppState = 'IDLE' | 'PROCESSING' | 'COMPLETED';

export default function Home() {
  const [state, setState] = useState<AppState>('IDLE');
  const [error, setError] = useState<string | null>(null);
  const [showResults, setShowResults] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [reportValues, setReportValues] = useState<any>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  const handleUpload = (file: File | null) => {
    if (!file) {
      setError('Please select a valid report (PDF, JPG, or PNG)');
      return;
    }

    // SIMULATED OCR & DETECTION LOGIC
    let extractedText = "";
    let mockValues = {};

    const fileName = file.name.toLowerCase();

    if (fileName.includes('cbc') || fileName.includes('count')) {
      extractedText = "COMPLETE BLOOD COUNT (CBC) LABORATORY REPORT. HEMOGLOBIN, WBC, RBC, PLATELETS.";
      mockValues = { hemoglobin: 13.8, wbc: 12500, rbc: 4.8, platelets: 210000 };
    } else if (fileName.includes('lipid') || fileName.includes('cholesterol')) {
      extractedText = "LIPID PROFILE ANALYSIS. CHOLESTEROL, HDL, LDL, TRIGLYCERIDES.";
      mockValues = { cholesterol: 245, ldl: 165, hdl: 38, triglycerides: 185 };
    } else {
      // Fallback to general metabolic
      extractedText = "GENERAL METABOLIC BLOOD PANEL. GLUCOSE, VITAMIN D, CRP.";
      mockValues = { glucose: 142, vitD: 14, crp: 4.2 };
    }

    const result = analyzeReport(extractedText, mockValues);

    setError(null);
    setShowResults(false);
    setState('PROCESSING');
    
    setTimeout(() => {
      setAnalysisResult(result);
      setReportValues(mockValues); // Save the raw values used
      setState('COMPLETED');
      
      setTimeout(() => {
        setShowResults(true);
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 50);
    }, 2500);
  };

  const onSaveReport = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        return { error: 'Please log in to save your clinical reports.' };
      }

      const { error: saveError } = await supabase
        .from('reports')
        .insert({
          user_id: user.id,
          report_type: analysisResult?.reportType || 'metabolic',
          data: reportValues,
          result: analysisResult
        });

      if (saveError) throw saveError;
      return { success: true };
    } catch (err: any) {
      console.error('Save Error:', err);
      return { error: err.message || 'Failed to save report to clinical vault.' };
    }
  };

  return (
    <main>
      <Navbar />
      
      <UploadSection 
        onUpload={handleUpload} 
        isProcessing={state === 'PROCESSING'} 
        error={error}
      />
      
      {state === 'PROCESSING' && (
        <section style={{ minHeight: '60vh', display: 'flex', alignItems: 'center' }}>
          <div className="container">
            <ProcessingState />
          </div>
        </section>
      )}
      
      <div 
        ref={resultsRef} 
        style={{ 
          minHeight: state === 'COMPLETED' ? 'auto' : '0',
          visibility: showResults ? 'visible' : 'hidden',
          opacity: showResults ? 1 : 0,
          transition: 'opacity 0.5s ease'
        }}
        className={showResults ? 'animate-in' : ''}
      >
        {state === 'COMPLETED' && analysisResult && (
          <ResultsPanel data={analysisResult} onSave={onSaveReport} />
        )}
      </div>

      {state === 'IDLE' && (
        <section id="features" style={{ padding: '80px 0', backgroundColor: 'var(--surface-low)' }}>
          <div className="container">
            <h2 style={{ textAlign: 'center', marginBottom: '48px', fontSize: '2.5rem' }}>Precision Intelligence</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '32px' }}>
              <FeatureCard 
                title="Universal Detection" 
                desc="Automatically identifies report types including CBC, Lipid Profiles, and Metabolic panels." 
              />
              <FeatureCard 
                title="Modular Analyzers" 
                desc="Specialized clinical logic for every diagnostic category, from hematology to cardiology." 
              />
              <FeatureCard 
                title="Trend Tracking" 
                desc="Sync insights to your clinical vault to monitor physiological shifts over time." 
              />
            </div>
          </div>
        </section>
      )}

      <Footer />
    </main>
  );
}

function FeatureCard({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="glass" style={{ padding: '32px', borderRadius: 'var(--radius-lg)' }}>
      <h3 style={{ marginBottom: '12px', color: 'var(--primary)' }}>{title}</h3>
      <p style={{ opacity: 0.6, fontSize: '0.95rem', lineHeight: 1.5 }}>{desc}</p>
    </div>
  );
}
