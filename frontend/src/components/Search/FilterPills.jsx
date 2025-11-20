import React, { useCallback } from 'react';
import styles from '../../styles/modules/FilterPills.module.css';

const FilterPills = ({
  activeFilter,
  onFilterChange,
  planetData,
  setSearchResults,
  isMobile,
}) => {
  // Apply filter
  const applyFilter = useCallback((filter) => {
    const filterMap = {
      'habitable': ['earth', 'mars', 'venus'],
      'largest': ['jupiter', 'saturn', 'uranus', 'neptune'],
      'closest': ['sun', 'mercury', 'venus', 'earth', 'mars'],
      'rings': ['saturn', 'jupiter', 'uranus', 'neptune'],
      'dwarfs': ['pluto'] // Assuming Pluto might be in planetData
    };

    const filterIds = filterMap[filter] || [];
    const filteredPlanets = planetData.filter(planet =>
      filterIds.includes(planet.id)
    );

    setSearchResults(filteredPlanets);
  }, [planetData, setSearchResults]);

  // Handle filter click
  const handleFilterClick = useCallback((filter) => {
    if (activeFilter === filter) {
      onFilterChange(null);
      setSearchResults([]);
    } else {
      onFilterChange(filter);
      applyFilter(filter);
    }
  }, [activeFilter, onFilterChange, applyFilter, setSearchResults]);

  const filters = [
    {
      id: 'habitable',
      label: '🌍 Habitable',
      title: 'Show potentially habitable planets'
    },
    {
      id: 'largest',
      label: '🔵 Largest',
      title: 'Show the largest planets'
    },
    {
      id: 'closest',
      label: '☀️ Closest to Sun',
      title: 'Show planets closest to the Sun'
    },
    {
      id: 'rings',
      label: '💫 Has Rings',
      title: 'Show planets with ring systems'
    },
    {
      id: 'dwarfs',
      label: '🟤 Dwarf Planets',
      title: 'Show dwarf planets'
    }
  ];

  return (
    <div className={styles.filterPills}>
      <div className={styles.filterLabel}>
        {isMobile ? 'Filter:' : 'Quick Filters:'}
      </div>
      <div className={styles.filterList}>
        {filters.map((filter) => (
          <button
            key={filter.id}
            className={`${styles.filterPill} ${activeFilter === filter.id ? styles.active : ''}`}
            onClick={() => handleFilterClick(filter.id)}
            title={filter.title}
            aria-pressed={activeFilter === filter.id}
            role="button"
          >
            <span className={styles.filterIcon}>{filter.label.split(' ')[0]}</span>
            <span className={styles.filterText}>{filter.label.split(' ').slice(1).join(' ')}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default FilterPills;