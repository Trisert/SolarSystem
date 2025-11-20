import React from 'react';
import styles from '../../styles/modules/ResetButton.module.css';

const ResetButton = ({
  onReset,
  disabled = false,
  variant = 'primary', // 'primary' or 'secondary'
}) => {
  const handleResetClick = () => {
    onReset?.();
  };

  const buttonClass = variant === 'primary'
    ? styles.resetButtonPrimary
    : styles.resetButtonSecondary;

  return (
    <div className={styles.resetButtonContainer}>
      <button
        className={`${styles.resetButton} ${buttonClass}`}
        onClick={handleResetClick}
        disabled={disabled}
        aria-label="Reset view to default position"
        title="Reset camera to default view"
      >
        <span className={styles.resetIcon}>🔄</span>
        <span className={styles.resetText}>Reset View</span>
      </button>

      {/* Keyboard shortcut hint */}
      <div className={styles.keyboardHint}>
        Press <kbd>R</kbd> to reset view
      </div>
    </div>
  );
};

export default ResetButton;