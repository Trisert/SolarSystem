import React from 'react';
import styles from '../../styles/modules/PlanetStats.module.css';

const PlanetStats = ({ data }) => {
  if (!data) return null;

  const stats = [
    {
      label: 'Radius',
      value: data.radius,
      icon: '📏',
      description: 'Distance from center to surface'
    },
    {
      label: 'Distance from Sun',
      value: data.distance,
      icon: '☀️',
      description: 'Average distance from the Sun'
    },
    {
      label: 'Mass',
      value: data.mass,
      icon: '⚖️',
      description: 'Total mass of the celestial body'
    },
    {
      label: 'Temperature',
      value: data.temperature,
      icon: '🌡️',
      description: 'Surface or atmospheric temperature'
    }
  ];

  return (
    <div className={styles.planetStats}>
      <h3 className={styles.statsTitle}>Physical Characteristics</h3>
      <div className={styles.statsGrid}>
        {stats.map((stat, index) => (
          <div key={index} className={styles.statItem}>
            <div className={styles.statHeader}>
              <span className={styles.statIcon}>{stat.icon}</span>
              <span className={styles.statLabel}>{stat.label}</span>
            </div>
            <div className={styles.statValue}>{stat.value}</div>
            <div className={styles.statDescription}>{stat.description}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PlanetStats;