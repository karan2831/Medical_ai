'use client';

import { useState, useRef } from 'react';
import styles from './UploadSection.module.css';

interface UploadSectionProps {
  onUpload: (file: File | null) => void;
  isProcessing: boolean;
  error: string | null;
}

const UploadSection = ({ onUpload, isProcessing, error }: UploadSectionProps) => {
  const [isHovered, setIsHovered] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (isProcessing) return;
    setIsHovered(true);
  };

  const handleDragLeave = () => {
    setIsHovered(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (isProcessing) return;
    setIsHovered(false);
    
    const file = e.dataTransfer.files[0];
    if (file) {
      handleFile(file);
    }
  };

  const handleFileClick = () => {
    if (isProcessing) return;
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFile(file);
    }
  };

  const handleFile = (file: File) => {
    // Validate file type
    const validTypes = ['application/pdf', 'image/jpeg', 'image/png'];
    if (!validTypes.includes(file.type)) {
      onUpload(null); // Triggers error in parent or handled here
      return;
    }
    setFileName(file.name);
    onUpload(file);
  };

  return (
    <section className={styles.hero}>
      <div className={`container ${styles.heroContainer}`}>
        <div className={styles.heroContent}>
          <h1 className={styles.title}>Understand Your Medical Report in Seconds</h1>
          <p className={styles.subtitle}>
            Upload your lab results, MRI, or clinical notes and get AI-powered insights instantly. 
            Professional medical clarity, simplified for everyone.
          </p>
          <div className={styles.buttonGroup}>
            <button 
              className="primary-button" 
              onClick={handleFileClick}
              disabled={isProcessing}
            >
              {isProcessing ? 'Analyzing...' : 'Analyze My Report'}
            </button>
            <button 
              className="secondary-button" 
              onClick={() => onUpload(new File([], "sample_report.pdf", { type: 'application/pdf' }))}
              disabled={isProcessing}
            >
              Try Sample Report
            </button>
          </div>
          {error && <p className={styles.errorMessage}>{error}</p>}
        </div>

        <div 
          className={`${styles.uploadCard} ${isHovered ? styles.uploadCardHovered : ''} ${isProcessing ? styles.disabledCard : ''}`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={handleFileClick}
        >
          <input 
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".pdf, .jpg, .jpeg, .png"
            style={{ display: 'none' }}
          />
          
          <div className={styles.uploadIcon}>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 16V8M12 8L9 11M12 8L15 11" stroke="var(--primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M3 15V16C3 18.2091 4.79086 20 7 20H17C19.2091 20 21 18.2091 21 16V15" stroke="var(--primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M3 9V8C3 5.79086 4.79086 4 7 4H17C19.2091 4 21 5.79086 21 8V9" stroke="var(--primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          
          {fileName && !isProcessing ? (
            <div className={styles.fileSelected}>
              <span className={styles.fileName}>{fileName}</span>
              <p className={styles.uploadDesc}>Click to replace file</p>
            </div>
          ) : (
            <>
              <h3 className={styles.uploadTitle}>
                {isProcessing ? 'Processing Data...' : 'Analyze Your Report'}
              </h3>
              <p className={styles.uploadDesc}>Drag and drop your report or click to browse</p>
            </>
          )}

          <div className={styles.formats}>PDF, JPG, PNG</div>
          <div className={styles.privacyNote}>
            Your data is secure and not stored. End-to-end encrypted.
          </div>
        </div>
      </div>
    </section>
  );
};

export default UploadSection;
