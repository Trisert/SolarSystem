import React from 'react';
import styles from '../../styles/modules/OrbitalInfo.module.css';

const OrbitalInfo = ({ data }) => {
  if (!data) return null;

  const orbitalInfo = [
    {
      label: 'Orbital Period',
      value: data.orbitalPeriod,
      icon: '🌍',
      description: 'Time to complete one orbit around the Sun'
    },
    {
      label: 'Rotation Period',
      value: data.rotationPeriod,
      icon: '🔄',
      description: 'Time to complete one rotation on its axis'
    }
  ];

  const composition = data.composition ? data.composition.split(', ') : [];

  return (
    <div className={styles.orbitalInfo}>
      <h3 className={styles.orbitalTitle}>Orbital & Compositional Information</h3>

      {/* Orbital Data */}
      <div className={styles.orbitalGrid}>
        {orbitalInfo.map((info, index) => (
          <div key={index} className={styles.orbitalItem}>
            <div className={styles.orbitalHeader}>
              <span className={styles.orbitalIcon}>{info.icon}</span>
              <span className={styles.orbitalLabel}>{info.label}</span>
            </div>
            <div className={styles.orbitalValue}>{info.value}</div>
            <div className={styles.orbitalDescription}>{info.description}</div>
          </div>
        ))}
      </div>

      {/* Composition */}
      {composition.length > 0 && (
        <div className={styles.compositionSection}>
          <h4 className={styles.compositionTitle}>Composition</h4>
          <div className={styles.compositionList}>
            {composition.map((component, index) => (
              <div key={index} className={styles.compositionItem}>
                <span className={styles.compositionBullet}>•</span>
                <span className={styles.componentText}>{component}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Special notes for different planet types */}
      <div className={styles.specialNotes}>
        {data.type === 'gas giant' && (
          <div className={styles.note}>
            <span className={styles.noteIcon}>🌟</span>
            <span className={styles.noteText}>
              Gas giants have no solid surface and are composed mainly of hydrogen and helium.
            </span>
          </div>
        )}

        {data.type === 'ice giant' && (
          <div className={styles.note}>
            <span className={styles.noteIcon}>❄️</span>
            <span className={styles.noteText}>
              Ice giants contain more heavy elements than gas giants, including water, methane, and ammonia.
            </span>
          </div>
        )}

        {data.type === 'terrestrial' && (
          <div className={styles.note}>
            <span className={styles.noteIcon}>🏔️</span>
            <span className={styles.noteText}>
              Terrestrial planets have solid, rocky surfaces and metallic cores.
            </span>
          </div>
        )}

        {data.type === 'star' && (
          <div className={styles.note}>
            <span className={styles.noteIcon}>⭐</span>
            <span className={styles.noteText}>
              The Sun generates energy through nuclear fusion, converting hydrogen to helium in its core.
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrbitalInfo;