import React from 'react';
import styles from '../../styles/modules/ToggleControls.module.css';

const ToggleControls = ({
  showOrbits,
  showLabels,
  realisticScale,
  isAnimating,
  onOrbitsToggle,
  onLabelsToggle,
  onRealisticScaleToggle,
  onAnimationToggle,
  disabled = false,
}) => {
  const toggleItems = [
    {
      id: 'orbits',
      label: 'Show Orbits',
      checked: showOrbits,
      onChange: onOrbitsToggle,
      description: 'Display orbital paths around the sun',
      icon: '🌌',
    },
    {
      id: 'labels',
      label: 'Show Labels',
      checked: showLabels,
      onChange: onLabelsToggle,
      description: 'Display planet names and information',
      icon: '🏷️',
    },
    {
      id: 'realistic-scale',
      label: 'Realistic Scale',
      checked: realisticScale,
      onChange: onRealisticScaleToggle,
      description: 'Show planets at their actual relative sizes',
      icon: '📏',
    },
  ];

  return (
    <div className={styles.toggleControls}>
      <h3 className={styles.sectionTitle}>Display Options</h3>

      {/* Toggle Switches */}
      <div className={styles.toggleList}>
        {toggleItems.map((item) => (
          <div key={item.id} className={styles.toggleItem}>
            <label className={styles.toggleLabel}>
              <div className={styles.toggleContent}>
                <span className={styles.toggleIcon}>{item.icon}</span>
                <div className={styles.toggleText}>
                  <span className={styles.toggleLabelText}>{item.label}</span>
                  <span className={styles.toggleDescription}>{item.description}</span>
                </div>
              </div>
              <div className={styles.switchContainer}>
                <input
                  type="checkbox"
                  className={styles.toggleInput}
                  id={item.id}
                  checked={item.checked}
                  onChange={(e) => item.onChange(e.target.checked)}
                  disabled={disabled}
                  aria-describedby={`${item.id}-description`}
                />
                <span className={styles.switchSlider} />
                <span className={styles.switchKnob} />
              </div>
            </label>
          </div>
        ))}
      </div>

      {/* Animation Control */}
      <div className={styles.animationControl}>
        <button
          className={`${styles.animationButton} ${isAnimating ? styles.playing : styles.paused}`}
          onClick={onAnimationToggle}
          disabled={disabled}
          aria-label={isAnimating ? 'Pause animation' : 'Play animation'}
        >
          <span className={styles.animationIcon}>
            {isAnimating ? '⏸️' : '▶️'}
          </span>
          <span className={styles.animationText}>
            {isAnimating ? 'Pause Animation' : 'Play Animation'}
          </span>
        </button>

        <div className={styles.animationDescription}>
          {isAnimating
            ? 'Planets are currently orbiting the sun'
            : 'Animation is paused'
          }
        </div>
      </div>

      {/* Quick Actions */}
      <div className={styles.quickActions}>
        <h4 className={styles.quickActionsTitle}>Quick Actions</h4>
        <div className={styles.quickActionsGrid}>
          <button
            className={styles.quickActionButton}
            onClick={() => onOrbitsToggle(true)}
            disabled={disabled || showOrbits}
            aria-label="Show all orbits"
          >
            <span className={styles.quickActionIcon}>🌌</span>
            <span className={styles.quickActionText}>Show All</span>
          </button>

          <button
            className={styles.quickActionButton}
            onClick={() => onOrbitsToggle(false)}
            disabled={disabled || !showOrbits}
            aria-label="Hide all orbits"
          >
            <span className={styles.quickActionIcon}>🚫</span>
            <span className={styles.quickActionText}>Hide All</span>
          </button>

          <button
            className={styles.quickActionButton}
            onClick={() => {
              onOrbitsToggle(false);
              onLabelsToggle(false);
            }}
            disabled={disabled || (!showOrbits && !showLabels)}
            aria-label="Minimal view"
          >
            <span className={styles.quickActionIcon}>👁️</span>
            <span className={styles.quickActionText}>Minimal</span>
          </button>

          <button
            className={styles.quickActionButton}
            onClick={() => {
              onOrbitsToggle(true);
              onLabelsToggle(true);
            }}
            disabled={disabled || (showOrbits && showLabels)}
            aria-label="Full view"
          >
            <span className={styles.quickActionIcon}>🔍</span>
            <span className={styles.quickActionText}>Full Info</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ToggleControls;