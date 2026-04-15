'use client';

import { useState, useEffect } from 'react';
import styles from './ProcessingState.module.css';

const steps = [
  "Extracting report data...",
  "Analyzing health parameters...",
  "Generating insights..."
];

const ProcessingState = () => {
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStep((prev) => (prev < steps.length - 1 ? prev + 1 : prev));
    }, 800); // Cycle through steps over 2.4s

    return () => clearInterval(interval);
  }, []);

  return (
    <div className={styles.container}>
      <div className={styles.loader}>
        <div className={styles.spinner}></div>
        <div className={styles.textStack}>
          <h2 className={styles.title}>{steps[currentStep]}</h2>
          <p className={styles.subtitle}>Our clinical AI is cross-referencing markers with diagnostic databases...</p>
        </div>
        <div className={styles.progressTrack}>
          <div className={styles.progressFill}></div>
        </div>
      </div>
    </div>
  );
};

export default ProcessingState;
