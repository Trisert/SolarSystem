import React, { useState, useEffect } from 'react';
import LoadingProgress from './LoadingProgress';
import styles from '../../styles/modules/LoadingScreen.module.css';

const LoadingScreen = ({
  isLoading = true,
  loadingSteps = [
    'Initializing 3D environment',
    'Loading celestial bodies',
    'Creating orbital paths',
    'Setting up lighting',
    'Configuring camera controls',
    'Solar system ready!'
  ],
  estimatedLoadTime = 3000,
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!isLoading) {
      // Start completion animation
      const completeTimer = setTimeout(() => {
        setIsComplete(true);
      }, 500);
      return () => clearTimeout(completeTimer);
    }
  }, [isLoading]);

  useEffect(() => {
    // Simulate loading progress
    const stepDuration = estimatedLoadTime / loadingSteps.length;

    const progressInterval = setInterval(() => {
      setProgress(prev => {
        const newProgress = prev + (100 / loadingSteps.length) * 0.1;
        return Math.min(newProgress, 95);
      });
    }, stepDuration * 0.1);

    const stepInterval = setInterval(() => {
      setCurrentStep(prev => {
        if (prev < loadingSteps.length - 1) {
          return prev + 1;
        }
        return prev;
      });
    }, stepDuration);

    // Complete loading
    const completeTimer = setTimeout(() => {
      setProgress(100);
      clearInterval(progressInterval);
      clearInterval(stepInterval);
    }, estimatedLoadTime);

    return () => {
      clearInterval(progressInterval);
      clearInterval(stepInterval);
      clearTimeout(completeTimer);
    };
  }, [loadingSteps.length, estimatedLoadTime]);

  if (isComplete) {
    return null;
  }

  return (
    <div className={`${styles.loadingScreen} ${isComplete ? styles.fadeOut : styles.show}`}>
      <div className={styles.loadingContainer}>
        {/* Solar System Animation */}
        <div className={styles.solarSystemAnimation}>
          <div className={styles.loadingSun}>
            <div className={styles.sunGlow} />
            <div className={styles.sunCore}>☀️</div>
          </div>

          {/* Orbiting Planets */}
          <div className={styles.loadingOrbits}>
            <div className={styles.loadingOrbit} style={{ animationDelay: '0s' }}>
              <div className={styles.loadingPlanet}>☿️</div>
            </div>
            <div className={styles.loadingOrbit} style={{ animationDelay: '0.5s' }}>
              <div className={styles.loadingPlanet}>♀️</div>
            </div>
            <div className={styles.loadingOrbit} style={{ animationDelay: '1s' }}>
              <div className={styles.loadingPlanet}>🌍</div>
            </div>
            <div className={styles.loadingOrbit} style={{ animationDelay: '1.5s' }}>
              <div className={styles.loadingPlanet}>🔴</div>
            </div>
            <div className={styles.loadingOrbit} style={{ animationDelay: '2s' }}>
              <div className={styles.loadingPlanet}>🟠</div>
            </div>
          </div>
        </div>

        {/* Loading Text */}
        <div className={styles.loadingContent}>
          <h1 className={styles.loadingTitle}>
            Loading Solar System
            <span className={styles.loadingEllipsis}>...</span>
          </h1>

          <p className={styles.loadingSubtitle}>
            {loadingSteps[currentStep]}
          </p>

          {/* Progress Bar */}
          <LoadingProgress
            progress={progress}
            currentStep={currentStep}
            totalSteps={loadingSteps.length}
          />

          {/* Loading Tips */}
          <div className={styles.loadingTips}>
            <h3 className={styles.tipsTitle}>Tips:</h3>
            <ul className={styles.tipsList}>
              <li>Use <kbd>/</kbd> to quickly search for planets</li>
              <li>Click and drag to rotate the view</li>
              <li>Scroll to zoom in and out</li>
              <li>Press <kbd>F</kbd> to follow a selected planet</li>
            </ul>
          </div>
        </div>

        {/* Background Stars */}
        <div className={styles.starsBackground}>
          {Array.from({ length: 50 }).map((_, i) => (
            <div
              key={i}
              className={styles.star}
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 3}s`,
                animationDuration: `${2 + Math.random() * 3}s`
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default LoadingScreen;