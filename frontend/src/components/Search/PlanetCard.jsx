import React, { memo } from 'react';
import styles from '../../styles/modules/PlanetCard.module.css';

const PlanetCard = memo(({
  planet,
  searchQuery,
  onPlanetSelect,
  highlighted = false,
  isMobile = false,
  index = 0,
}) => {
  // Highlight match text
  const highlightMatch = (text, query) => {
    if (!query) return text;

    const regex = new RegExp(`(${query})`, 'gi');
    return text.replace(regex, '<mark>$1</mark>');
  };

  // Get planet type label
  const getPlanetTypeLabel = (type) => {
    const typeLabels = {
      'star': 'Star',
      'terrestrial': 'Rocky Planet',
      'gas giant': 'Gas Giant',
      'ice giant': 'Ice Giant',
      'unknown': 'Celestial Body'
    };
    return typeLabels[type.toLowerCase()] || 'Celestial Body';
  };

  // Handle planet selection
  const handlePlanetClick = (enableFollowMode = false) => {
    onPlanetSelect(planet, enableFollowMode);
  };

  // Handle action button clicks
  const handleActionClick = (e, enableFollowMode) => {
    e.stopPropagation();
    handlePlanetClick(enableFollowMode);
  };

  return (
    <div
      className={`${styles.planetCard} ${highlighted ? styles.highlighted : ''}`}
      role="option"
      aria-selected={highlighted}
      data-index={index}
      tabIndex={-1}
      onClick={() => handlePlanetClick(false)}
    >
      <div className={styles.planetContent}>
        <div className={styles.planetIcon}>{planet.emoji}</div>
        <div className={styles.planetInfo}>
          <h4
            className={styles.planetName}
            dangerouslySetInnerHTML={{
              __html: highlightMatch(planet.displayName, searchQuery)
            }}
          />
          <p className={styles.planetDescription}>{planet.description}</p>
          <div className={styles.planetMeta}>
            <span className={`${styles.planetTag} ${styles.typeTag}`}>
              {getPlanetTypeLabel(planet.type)}
            </span>
            <span className={styles.planetTag}>{planet.distance}</span>
            <span className={styles.planetTag}>{planet.period}</span>
            {!isMobile && planet.tags && planet.tags.slice(0, 2).map((tag, tagIndex) => (
              <span key={tagIndex} className={styles.planetTag}>
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className={styles.planetActions}>
        <button
          className={styles.actionButton}
          onClick={(e) => handleActionClick(e, false)}
          title="Focus on this planet"
          aria-label={`Focus on ${planet.displayName}`}
        >
          {isMobile ? '📍' : 'Focus'}
        </button>
        <button
          className={styles.actionButton}
          onClick={(e) => handleActionClick(e, true)}
          title="Follow this planet"
          aria-label={`Follow ${planet.displayName}`}
        >
          {isMobile ? '🎯' : 'Follow'}
        </button>
      </div>
    </div>
  );
});

PlanetCard.displayName = 'PlanetCard';

export default PlanetCard;