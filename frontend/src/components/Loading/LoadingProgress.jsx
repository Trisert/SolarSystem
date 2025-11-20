import React from 'react';
import styles from '../../styles/modules/LoadingProgress.module.css';

const LoadingProgress = ({
  progress = 0,
  currentStep = 0,
  totalSteps = 6,
  showSteps = true,
  height = '4px',
  color = '#4CAF50',
}) => {
  // Calculate step progress
  const stepProgress = totalSteps > 0 ? (currentStep / totalSteps) * 100 : 0;

  return (
    <div className={styles.loadingProgress}>
      {/* Progress Bar Container */}
      <div
        className={styles.progressBar}
        style={{ height }}
        role="progressbar"
        aria-valuenow={Math.round(progress)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Loading progress: ${Math.round(progress)}%`}
      >
        {/* Background Track */}
        <div className={styles.progressTrack} />

        {/* Progress Fill */}
        <div
          className={styles.progressFill}
          style={{
            width: `${Math.max(progress, stepProgress)}%`,
            backgroundColor: color,
          }}
        />

        {/* Animated Glow Effect */}
        <div
          className={styles.progressGlow}
          style={{
            width: `${Math.max(progress, stepProgress)}%`,
          }}
        />
      </div>

      {/* Step Indicators */}
      {showSteps && totalSteps > 0 && (
        <div className={styles.stepIndicators}>
          {Array.from({ length: totalSteps }).map((_, index) => (
            <div
              key={index}
              className={`${styles.stepIndicator} ${
                index < currentStep ? styles.completed : ''
              } ${index === currentStep ? styles.active : ''}`}
              style={{
                left: `${(index / (totalSteps - 1)) * 100}%`,
              }}
            >
              <div className={styles.stepDot} />
              {index < currentStep && (
                <div className={styles.stepCheck}>✓</div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Progress Text */}
      <div className={styles.progressText}>
        <span className={styles.progressPercentage}>
          {Math.round(Math.max(progress, stepProgress))}%
        </span>
        <span className={styles.progressSteps}>
          Step {Math.min(currentStep + 1, totalSteps)} of {totalSteps}
        </span>
      </div>
    </div>
  );
};

export default LoadingProgress;