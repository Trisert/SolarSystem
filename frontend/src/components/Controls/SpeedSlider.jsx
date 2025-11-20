import React, { useCallback } from 'react';
import styles from '../../styles/modules/SpeedSlider.module.css';

const SpeedSlider = ({
  speed = 1.0,
  onSpeedChange,
  min = 0,
  max = 5,
  step = 0.1,
  disabled = false,
}) => {
  const handleInputChange = useCallback((e) => {
    const newSpeed = parseFloat(e.target.value);
    onSpeedChange?.(newSpeed);
  }, [onSpeedChange]);

  const handleSpeedPreset = useCallback((presetSpeed) => {
    onSpeedChange?.(presetSpeed);
  }, [onSpeedChange]);

  const speedPresets = [
    { label: 'Paused', value: 0 },
    { label: 'Slow', value: 0.5 },
    { label: 'Normal', value: 1 },
    { label: 'Fast', value: 2 },
    { label: 'Very Fast', value: 3 },
  ];

  return (
    <div className={styles.speedSlider}>
      <div className={styles.sliderHeader}>
        <label htmlFor="speed-slider" className={styles.sliderLabel}>
          Animation Speed
        </label>
        <div className={styles.speedValue}>
          <span className={styles.speedNumber}>{speed.toFixed(1)}</span>
          <span className={styles.speedUnit}>x</span>
        </div>
      </div>

      <div className={styles.sliderContainer}>
        <input
          type="range"
          id="speed-slider"
          className={styles.slider}
          min={min}
          max={max}
          step={step}
          value={speed}
          onChange={handleInputChange}
          disabled={disabled}
          aria-label="Animation speed"
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={speed}
          aria-valuetext={`${speed.toFixed(1)}x speed`}
        />

        {/* Speed markers */}
        <div className={styles.speedMarkers}>
          {speedPresets.map((preset) => (
            <div
              key={preset.value}
              className={`${styles.speedMarker} ${Math.abs(speed - preset.value) < 0.1 ? styles.active : ''}`}
              style={{
                left: `${((preset.value - min) / (max - min)) * 100}%`,
              }}
              title={`${preset.label} (${preset.value}x)`}
              onClick={() => handleSpeedPreset(preset.value)}
            />
          ))}
        </div>
      </div>

      {/* Speed Presets */}
      <div className={styles.speedPresets}>
        {speedPresets.map((preset) => (
          <button
            key={preset.value}
            className={`${styles.presetButton} ${Math.abs(speed - preset.value) < 0.1 ? styles.active : ''}`}
            onClick={() => handleSpeedPreset(preset.value)}
            disabled={disabled}
            title={`Set speed to ${preset.label} (${preset.value}x)`}
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* Speed description */}
      <div className={styles.speedDescription}>
        {speed === 0 && <span>Animation paused</span>}
        {speed > 0 && speed < 0.5 && <span>Very slow animation</span>}
        {speed >= 0.5 && speed < 1 && <span>Slow animation</span>}
        {speed >= 1 && speed < 2 && <span>Normal speed</span>}
        {speed >= 2 && speed < 3 && <span>Fast animation</span>}
        {speed >= 3 && <span>Very fast animation</span>}
      </div>
    </div>
  );
};

export default SpeedSlider;