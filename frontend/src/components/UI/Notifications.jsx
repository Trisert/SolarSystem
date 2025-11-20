import React, { useState, useEffect, useRef, useCallback } from 'react';
import styles from '../../styles/modules/Notifications.module.css';

const Notifications = ({
  notifications = [],
  toasts = [],
  statusIndicators = {},
  onRemoveToast,
  onClearAllToasts,
  maxVisible = 5,
  position = 'top-right'
}) => {
  const [expanded, setExpanded] = useState(false);
  const [hoveredToast, setHoveredToast] = useState(null);
  const containerRef = useRef(null);
  const animationFrameRef = useRef(null);

  // Notification type configurations
  const getNotificationStyles = useCallback((type) => {
    const typeStyles = {
      info: {
        bgColor: 'var(--color-info-bg)',
        borderColor: 'var(--color-info-border)',
        textColor: 'var(--color-info-text)',
        iconColor: 'var(--color-info-icon)'
      },
      success: {
        bgColor: 'var(--color-success-bg)',
        borderColor: 'var(--color-success-border)',
        textColor: 'var(--color-success-text)',
        iconColor: 'var(--color-success-icon)'
      },
      warning: {
        bgColor: 'var(--color-warning-bg)',
        borderColor: 'var(--color-warning-border)',
        textColor: 'var(--color-warning-text)',
        iconColor: 'var(--color-warning-icon)'
      },
      error: {
        bgColor: 'var(--color-error-bg)',
        borderColor: 'var(--color-error-border)',
        textColor: 'var(--color-error-text)',
        iconColor: 'var(--color-error-icon)'
      },
      achievement: {
        bgColor: 'var(--color-achievement-bg)',
        borderColor: 'var(--color-achievement-border)',
        textColor: 'var(--color-achievement-text)',
        iconColor: 'var(--color-achievement-icon)'
      },
      follow: {
        bgColor: 'var(--color-follow-bg)',
        borderColor: 'var(--color-follow-border)',
        textColor: 'var(--color-follow-text)',
        iconColor: 'var(--color-follow-icon)'
      },
      keyboard: {
        bgColor: 'var(--color-keyboard-bg)',
        borderColor: 'var(--color-keyboard-border)',
        textColor: 'var(--color-keyboard-text)',
        iconColor: 'var(--color-keyboard-icon)'
      },
      camera: {
        bgColor: 'var(--color-camera-bg)',
        borderColor: 'var(--color-camera-border)',
        textColor: 'var(--color-camera-text)',
        iconColor: 'var(--color-camera-icon)'
      },
      touch: {
        bgColor: 'var(--color-touch-bg)',
        borderColor: 'var(--color-touch-border)',
        textColor: 'var(--color-touch-text)',
        iconColor: 'var(--color-touch-icon)'
      },
      performance: {
        bgColor: 'var(--color-performance-bg)',
        borderColor: 'var(--color-performance-border)',
        textColor: 'var(--color-performance-text)',
        iconColor: 'var(--color-performance-icon)'
      }
    };

    return typeStyles[type] || typeStyles.info;
  }, []);

  // Get notification icon
  const getNotificationIcon = useCallback((type) => {
    const icons = {
      info: 'ℹ️',
      success: '✅',
      warning: '⚠️',
      error: '❌',
      achievement: '🏆',
      follow: '📷',
      keyboard: '⌨️',
      camera: '🎥',
      touch: '👆',
      performance: '📊'
    };

    return icons[type] || icons.info;
  }, []);

  // Handle mouse enter for toast pausing
  const handleMouseEnter = useCallback((toastId) => {
    setHoveredToast(toastId);
  }, []);

  // Handle mouse leave for toast resuming
  const handleMouseLeave = useCallback(() => {
    setHoveredToast(null);
  }, []);

  // Handle toast removal
  const handleRemoveToast = useCallback((toastId) => {
    if (onRemoveToast) {
      onRemoveToast(toastId);
    }
  }, [onRemoveToast]);

  // Handle toast action click
  const handleToastAction = useCallback((toast, action) => {
    if (action && action.callback) {
      action.callback();
    }
    // Optionally remove toast after action
    if (action && action.dismissOnClick !== false) {
      handleRemoveToast(toast.id);
    }
  }, [handleRemoveToast]);

  // Clear all toasts
  const handleClearAll = useCallback(() => {
    if (onClearAllToasts) {
      onClearAllToasts();
    }
  }, [onClearAllToasts]);

  // Animate toast progress bars
  useEffect(() => {
    const animateProgress = () => {
      const now = Date.now();

      // Update progress for each toast
      toasts.forEach(toast => {
        if (toast.duration > 0 && !toast.persistent && hoveredToast !== toast.id) {
          const elapsed = now - toast.timestamp;
          const progress = Math.max(0, 100 - (elapsed / toast.duration) * 100);

          // Update toast progress in DOM
          const progressBar = document.querySelector(`[data-toast-progress="${toast.id}"]`);
          if (progressBar) {
            progressBar.style.width = `${progress}%`;
          }
        }
      });

      animationFrameRef.current = requestAnimationFrame(animateProgress);
    };

    if (toasts.length > 0) {
      animationFrameRef.current = requestAnimationFrame(animateProgress);
    }

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [toasts, hoveredToast]);

  // Limit visible toasts
  const visibleToasts = toasts.slice(-maxVisible);
  const hasMultipleToasts = toasts.length > 1;

  return (
    <div className={`${styles.notificationsContainer} ${styles[position]}`} ref={containerRef}>
      {/* Status Indicators */}
      {Object.entries(statusIndicators).length > 0 && (
        <div className={styles.statusIndicators}>
          {Object.entries(statusIndicators).map(([key, status]) => {
            const statusStyles = getNotificationStyles(status.type || 'info');
            return (
              <div
                key={key}
                className={`${styles.statusIndicator} ${status.active ? styles.active : ''}`}
                style={{
                  backgroundColor: statusStyles.bgColor,
                  borderColor: statusStyles.borderColor
                }}
                title={`${key}: ${status.message || 'Active'}`}
              >
                <span className={styles.statusIcon}>
                  {status.icon || getNotificationIcon(status.type)}
                </span>
                {status.message && (
                  <span className={styles.statusMessage}>{status.message}</span>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Toast Notifications */}
      <div className={styles.toastsContainer}>
        {visibleToasts.map((toast, index) => {
          const toastStyles = getNotificationStyles(toast.type);
          const isHovered = hoveredToast === toast.id;
          const isPaused = isHovered || toast.paused;

          return (
            <div
              key={toast.id}
              className={`${styles.toast} ${isHovered ? styles.hovered : ''} ${toast.persistent ? styles.persistent : ''}`}
              style={{
                backgroundColor: toastStyles.bgColor,
                borderColor: toastStyles.borderColor,
                color: toastStyles.textColor,
                animationDelay: `${index * 100}ms`,
                transform: `translateY(${index * 10}px)`,
                zIndex: maxVisible - index
              }}
              onMouseEnter={() => handleMouseEnter(toast.id)}
              onMouseLeave={handleMouseLeave}
            >
              {/* Toast Content */}
              <div className={styles.toastContent}>
                {/* Icon */}
                <div className={styles.toastIcon} style={{ color: toastStyles.iconColor }}>
                  {toast.icon || getNotificationIcon(toast.type)}
                </div>

                {/* Message */}
                <div className={styles.toastMessage}>
                  <div className={styles.toastText}>{toast.message}</div>
                  {toast.title && (
                    <div className={styles.toastTitle}>{toast.title}</div>
                  )}
                </div>

                {/* Actions */}
                {toast.action && (
                  <button
                    className={styles.toastAction}
                    onClick={() => handleToastAction(toast, toast.action)}
                    style={{ color: toastStyles.textColor }}
                  >
                    {toast.action.label}
                  </button>
                )}

                {/* Close Button */}
                {(toast.dismissible || toast.persistent) && (
                  <button
                    className={styles.toastClose}
                    onClick={() => handleRemoveToast(toast.id)}
                    style={{ color: toastStyles.textColor }}
                    aria-label="Close notification"
                  >
                    ×
                  </button>
                )}
              </div>

              {/* Progress Bar */}
              {toast.showProgress && !toast.persistent && (
                <div className={styles.toastProgress}>
                  <div
                    className={styles.toastProgressBar}
                    data-toast-progress={toast.id}
                    style={{
                      backgroundColor: toastStyles.borderColor,
                      width: isPaused ? `${toast.progress || 100}%` : '100%'
                    }}
                  />
                </div>
              )}

              {/* Pause Indicator */}
              {isPaused && !toast.persistent && (
                <div className={styles.pauseIndicator}>
                  <span className={styles.pauseIcon}>⏸️</span>
                </div>
              )}
            </div>
          );
        })}

        {/* Clear All Button */}
        {hasMultipleToasts && (
          <div className={styles.toastActions}>
            <button
              className={styles.clearAllButton}
              onClick={handleClearAll}
            >
              Clear All ({toasts.length})
            </button>
          </div>
        )}

        {/* Expand/Collapse Button */}
        {toasts.length > maxVisible && (
          <button
            className={styles.expandButton}
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? 'Show Less' : `Show More (${toasts.length - maxVisible} more)`}
          </button>
        )}
      </div>

      {/* Expanded Toasts */}
      {expanded && toasts.length > maxVisible && (
        <div className={styles.expandedToasts}>
          {toasts.slice(0, -maxVisible).reverse().map((toast) => {
            const toastStyles = getNotificationStyles(toast.type);
            return (
              <div
                key={toast.id}
                className={`${styles.toast} ${styles.expanded}`}
                style={{
                  backgroundColor: toastStyles.bgColor,
                  borderColor: toastStyles.borderColor,
                  color: toastStyles.textColor
                }}
              >
                <div className={styles.toastContent}>
                  <div className={styles.toastIcon} style={{ color: toastStyles.iconColor }}>
                    {toast.icon || getNotificationIcon(toast.type)}
                  </div>
                  <div className={styles.toastMessage}>
                    <div className={styles.toastText}>{toast.message}</div>
                    {toast.title && (
                      <div className={styles.toastTitle}>{toast.title}</div>
                    )}
                    <div className={styles.toastTimestamp}>
                      {new Date(toast.timestamp).toLocaleTimeString()}
                    </div>
                  </div>
                  <button
                    className={styles.toastClose}
                    onClick={() => handleRemoveToast(toast.id)}
                    style={{ color: toastStyles.textColor }}
                  >
                    ×
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Notification Count Badge */}
      {toasts.length > maxVisible && (
        <div className={styles.notificationBadge}>
          {toasts.length}
        </div>
      )}
    </div>
  );
};

// Toast Component for individual toast items
export const Toast = ({
  toast,
  onRemove,
  onPause,
  onResume,
  isHovered,
  styles: customStyles = {}
}) => {
  const [isAnimatingOut, setIsAnimatingOut] = useState(false);

  const handleRemove = useCallback(() => {
    setIsAnimatingOut(true);
    setTimeout(() => {
      if (onRemove) onRemove(toast.id);
    }, 300);
  }, [toast.id, onRemove]);

  const handleMouseEnter = useCallback(() => {
    if (onPause) onPause(toast.id);
  }, [toast.id, onPause]);

  const handleMouseLeave = useCallback(() => {
    if (onResume) onResume(toast.id);
  }, [toast.id, onResume]);

  return (
    <div
      className={`toast ${isAnimatingOut ? 'toast-exit' : 'toast-enter'} ${isHovered ? 'toast-hovered' : ''}`}
      style={customStyles}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Toast content will be rendered by parent Notifications component */}
    </div>
  );
};

// Achievement Notification Component
export const AchievementNotification = ({ achievement, onDismiss, onViewDetails }) => {
  return (
    <div className="achievement-notification">
      <div className="achievement-icon">
        <span className="achievement-emoji">{achievement.icon}</span>
      </div>
      <div className="achievement-content">
        <div className="achievement-title">{achievement.title}</div>
        <div className="achievement-description">{achievement.description}</div>
        <div className="achievement-points">+{achievement.points} points</div>
      </div>
      <div className="achievement-actions">
        {onViewDetails && (
          <button className="achievement-details-btn" onClick={onViewDetails}>
            Details
          </button>
        )}
        <button className="achievement-dismiss-btn" onClick={onDismiss}>
          Dismiss
        </button>
      </div>
    </div>
  );
};

// Status Indicator Component
export const StatusIndicator = ({
  status,
  position = 'top-left',
  onClick,
  onHover
}) => {
  const [isHovered, setIsHovered] = useState(false);

  const handleClick = useCallback(() => {
    if (onClick) onClick(status);
  }, [status, onClick]);

  const handleMouseEnter = useCallback(() => {
    setIsHovered(true);
    if (onHover) onHover(status);
  }, [status, onHover]);

  const handleMouseLeave = useCallback(() => {
    setIsHovered(false);
  }, []);

  if (!status || !status.active) return null;

  return (
    <div
      className={`status-indicator status-${status.type} ${isHovered ? 'hovered' : ''}`}
      style={{ position: 'fixed', [position]: '20px' }}
      onClick={handleClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      title={status.message || status.label}
    >
      <span className="status-icon">{status.icon}</span>
      {isHovered && status.message && (
        <div className="status-tooltip">
          {status.message}
        </div>
      )}
    </div>
  );
};

export default Notifications;