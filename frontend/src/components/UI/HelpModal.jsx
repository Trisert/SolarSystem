import React, { useState, useEffect, useCallback } from 'react';
import styles from '../../styles/modules/HelpModal.module.css';

const HelpModal = ({ isOpen, onClose, keyboardShortcuts }) => {
  const [activeCategory, setActiveCategory] = useState('basic');
  const [searchTerm, setSearchTerm] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Close modal on escape key
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  // Filter shortcuts based on search term
  const filteredShortcuts = useCallback(() => {
    if (!keyboardShortcuts) return [];

    return keyboardShortcuts.filter(shortcut => {
      const searchLower = searchTerm.toLowerCase();
      return (
        shortcut.key.toLowerCase().includes(searchLower) ||
        shortcut.description.toLowerCase().includes(searchLower) ||
        (shortcut.category && shortcut.category.toLowerCase().includes(searchLower))
      );
    });
  }, [keyboardShortcuts, searchTerm]);

  // Group shortcuts by category
  const groupedShortcuts = useCallback(() => {
    const shortcuts = filteredShortcuts();
    const groups = {};

    shortcuts.forEach(shortcut => {
      const category = shortcut.category || 'basic';
      if (!groups[category]) {
        groups[category] = [];
      }
      groups[category].push(shortcut);
    });

    return groups;
  }, [filteredShortcuts]);

  const categories = [
    { id: 'basic', name: 'Basic Controls', icon: '🎮' },
    { id: 'navigation', name: 'Navigation', icon: '🧭' },
    { id: 'camera', name: 'Camera Controls', icon: '📷' },
    { id: 'animation', name: 'Animation', icon: '▶️' },
    { id: 'search', name: 'Search', icon: '🔍' },
    { id: 'touch', name: 'Touch Gestures', icon: '👆' },
    { id: 'advanced', name: 'Advanced', icon: '⚙️' }
  ];

  const touchGestures = [
    { gesture: 'Single Tap', description: 'Select planet', icon: '👆' },
    { gesture: 'Double Tap', description: 'Cinematic focus on planet', icon: '👆👆' },
    { gesture: 'Long Press', description: 'Toggle follow mode', icon: '⏱️' },
    { gesture: 'Pinch', description: 'Zoom in/out', icon: '🤏' },
    { gesture: 'Two-finger Rotate', description: 'Rotate camera', icon: '🔄' },
    { gesture: 'Two-finger Pan', description: 'Pan camera', icon: '✋' },
    { gesture: 'Swipe', description: 'Quick navigation', icon: '👉' }
  ];

  const advancedFeatures = [
    { feature: 'Cinematic Mode', description: 'Dramatic camera movements and transitions' },
    { feature: 'Collision Detection', description: 'Prevents camera from clipping through objects' },
    { feature: 'Intelligent Positioning', description: 'Automatically finds best viewing angles' },
    { feature: 'LOD System', description: 'Level of Detail for performance optimization' },
    { feature: 'Frustum Culling', description: 'Only renders visible objects' },
    { feature: 'Achievement System', description: 'Track your exploration progress' },
    { feature: 'Performance Monitoring', description: 'Real-time FPS and performance stats' },
    { feature: 'Inertia Physics', description: 'Natural camera movement with momentum' }
  ];

  if (!isOpen) return null;

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className={styles.header}>
          <h2 className={styles.title}>
            <span className={styles.icon}>📚</span>
            Help & Shortcuts
          </h2>
          <button className={styles.closeButton} onClick={onClose} aria-label="Close help">
            ×
          </button>
        </div>

        {/* Search Bar */}
        <div className={styles.searchBar}>
          <input
            type="text"
            placeholder="Search shortcuts..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={styles.searchInput}
          />
          {searchTerm && (
            <button
              className={styles.clearSearch}
              onClick={() => setSearchTerm('')}
              aria-label="Clear search"
            >
              ×
            </button>
          )}
        </div>

        {/* Category Tabs */}
        <div className={styles.categories}>
          {categories.map(category => (
            <button
              key={category.id}
              className={`${styles.categoryTab} ${activeCategory === category.id ? styles.active : ''}`}
              onClick={() => setActiveCategory(category.id)}
            >
              <span className={styles.categoryIcon}>{category.icon}</span>
              {category.name}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className={styles.content}>
          {/* Keyboard Shortcuts */}
          {activeCategory !== 'touch' && activeCategory !== 'advanced' && (
            <div className={styles.section}>
              <h3 className={styles.sectionTitle}>
                {categories.find(c => c.id === activeCategory)?.icon} {' '}
                {categories.find(c => c.id === activeCategory)?.name}
              </h3>
              <div className={styles.shortcutsGrid}>
                {groupedShortcuts()[activeCategory]?.map((shortcut, index) => (
                  <div key={index} className={styles.shortcutItem}>
                    <div className={styles.shortcutKeys}>
                      {shortcut.key.split(' ').map((key, keyIndex) => (
                        <kbd key={keyIndex} className={styles.key}>
                          {key}
                        </kbd>
                      ))}
                    </div>
                    <div className={styles.shortcutDescription}>
                      {shortcut.description}
                    </div>
                  </div>
                )) || (
                  <p className={styles.noShortcuts}>No shortcuts found for this category.</p>
                )}
              </div>
            </div>
          )}

          {/* Touch Gestures */}
          {activeCategory === 'touch' && (
            <div className={styles.section}>
              <h3 className={styles.sectionTitle}>
                <span>👆</span> Touch Gestures
              </h3>
              <div className={styles.gesturesGrid}>
                {touchGestures.map((gesture, index) => (
                  <div key={index} className={styles.gestureItem}>
                    <div className={styles.gestureIcon}>
                      <span className={styles.iconLarge}>{gesture.icon}</span>
                    </div>
                    <div className={styles.gestureInfo}>
                      <div className={styles.gestureName}>{gesture.gesture}</div>
                      <div className={styles.gestureDescription}>{gesture.description}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Advanced Features */}
          {activeCategory === 'advanced' && (
            <div className={styles.section}>
              <h3 className={styles.sectionTitle}>
                <span>⚙️</span> Advanced Features
              </h3>
              <div className={styles.featuresList}>
                {advancedFeatures.map((feature, index) => (
                  <div key={index} className={styles.featureItem}>
                    <div className={styles.featureName}>{feature.feature}</div>
                    <div className={styles.featureDescription}>{feature.description}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className={styles.footer}>
          <div className={styles.footerActions}>
            <button
              className={styles.advancedToggle}
              onClick={() => setShowAdvanced(!showAdvanced)}
            >
              {showAdvanced ? 'Hide' : 'Show'} Advanced Tips
            </button>
            <button className={styles.closeFooterButton} onClick={onClose}>
              Got it!
            </button>
          </div>

          {showAdvanced && (
            <div className={styles.advancedTips}>
              <h4>Pro Tips:</h4>
              <ul>
                <li>Hold <kbd>Shift</kbd> while moving for faster camera controls</li>
                <li>Use number keys 1-9 for instant planet focusing</li>
                <li>Double-tap planets on mobile for cinematic views</li>
                <li>Long-press planets to quickly toggle follow mode</li>
                <li>Press <kbd>H</kbd> anytime to show this help</li>
                <li>Watch your FPS counter for performance optimization</li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HelpModal;