import React from 'react';
import styles from '../../styles/modules/FollowButton.module.css';

const FollowButton = ({
  selectedPlanet,
  isFollowing,
  onFollowToggle,
  disabled = false,
}) => {
  const buttonText = isFollowing
    ? 'Stop Following'
    : selectedPlanet
    ? `Follow ${selectedPlanet.name}`
    : 'Follow Selected Planet';

  const buttonIcon = isFollowing ? '🛑' : '🎯';
  const buttonClass = isFollowing ? styles.following : styles.follow;

  const handleFollowClick = () => {
    onFollowToggle?.();
  };

  return (
    <div className={styles.followButtonContainer}>
      <button
        className={`${styles.followButton} ${buttonClass}`}
        onClick={handleFollowClick}
        disabled={disabled || (!selectedPlanet && !isFollowing)}
        aria-label={isFollowing ? 'Stop following planet' : 'Follow selected planet'}
        aria-pressed={isFollowing}
      >
        <span className={styles.followIcon}>{buttonIcon}</span>
        <span className={styles.followText}>
          {buttonText}
          {!isFollowing && (
            <span className={styles.keyboardHint}>F</span>
          )}
        </span>
      </button>

      {/* Follow Status Indicator */}
      {isFollowing && (
        <div className={styles.followStatusIndicator}>
          <div className={styles.statusDot} />
          <span className={styles.statusText}>Follow Mode Active</span>
        </div>
      )}

      {/* Instructions when no planet is selected */}
      {!selectedPlanet && !isFollowing && (
        <div className={styles.followInstructions}>
          <p className={styles.instructionText}>
            Select a planet to enable follow mode
          </p>
          <div className={styles.instructionMethods}>
            <span className={styles.method}>
              <kbd>Click</kbd> planet
            </span>
            <span className={styles.methodSeparator}>or</span>
            <span className={styles.method}>
              <kbd>Search</kbd> and select
            </span>
          </div>
        </div>
      )}

      {/* Keyboard shortcut hint */}
      {selectedPlanet && !isFollowing && (
        <div className={styles.keyboardShortcut}>
          <kbd>F</kbd> to toggle follow mode
        </div>
      )}
    </div>
  );
};

export default FollowButton;