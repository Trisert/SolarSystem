import { useState, useCallback, useRef, useEffect } from 'react';

export const useNotificationSystem = () => {
  const [notifications, setNotifications] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [toasts, setToasts] = useState([]);
  const [statusIndicators, setStatusIndicators] = useState({});
  const notificationIdRef = useRef(0);
  const toastTimeoutsRef = useRef(new Map());

  // Configuration
  const configRef = useRef({
    maxNotifications: 5,
    defaultDuration: 5000,
    achievementDuration: 8000,
    statusUpdateInterval: 1000,
    enableSound: false,
    enableVibration: true,
    enableAnimations: true,
    position: 'top-right',
    theme: 'light'
  });

  // Notification types
  const NOTIFICATION_TYPES = {
    INFO: 'info',
    SUCCESS: 'success',
    WARNING: 'warning',
    ERROR: 'error',
    ACHIEVEMENT: 'achievement',
    FOLLOW: 'follow',
    CAMERA: 'camera',
    KEYBOARD: 'keyboard',
    TOUCH: 'touch',
    PERFORMANCE: 'performance'
  };

  // Achievement definitions
  const ACHIEVEMENTS = {
    FIRST_PLANET: {
      id: 'first_planet',
      title: 'Explorer',
      description: 'Selected your first planet',
      icon: '🌍',
      points: 10
    },
    ALL_PLANETS: {
      id: 'all_planets',
      title: 'Solar System Expert',
      description: 'Viewed all planets in the solar system',
      icon: '☀️',
      points: 50
    },
    FOLLOW_MASTER: {
      id: 'follow_master',
      title: 'Follow Mode Expert',
      description: 'Used follow mode on 5 different planets',
      icon: '📷',
      points: 25
    },
    SPEED_DEMON: {
      id: 'speed_demon',
      title: 'Speed Demon',
      description: 'Reached maximum animation speed',
      icon: '⚡',
      points: 15
    },
    CAMERA_WIZARD: {
      id: 'camera_wizard',
      title: 'Camera Wizard',
      description: 'Used all keyboard shortcuts for camera control',
      icon: '🎥',
      points: 30
    },
    TOUCH_MASTER: {
      id: 'touch_master',
      title: 'Touch Master',
      description: 'Used all touch gestures successfully',
      icon: '👆',
      points: 20
    },
    PLANETARY_GEOGRAPHER: {
      id: 'planetary_geographer',
      title: 'Planetary Geographer',
      description: 'Explored the surface of 3 planets',
      icon: '🗺️',
      points: 35
    },
    TIME_TRAVELER: {
      id: 'time_traveler',
      title: 'Time Traveler',
      description: 'Watched a complete orbit of Mars',
      icon: '⏰',
      points: 40
    }
  };

  // User progress tracking
  const userProgressRef = useRef({
    planetsViewed: new Set(),
    planetsFollowed: new Set(),
    keyboardShortcutsUsed: new Set(),
    touchGesturesUsed: new Set(),
    totalInteractions: 0,
    sessionStartTime: Date.now(),
    achievementsUnlocked: new Set()
  });

  // Generate unique ID
  const generateId = useCallback(() => {
    return `notification_${++notificationIdRef.current}_${Date.now()}`;
  }, []);

  // Show toast notification
  const showToast = useCallback((message, type = NOTIFICATION_TYPES.INFO, options = {}) => {
    const id = generateId();
    const toast = {
      id,
      message,
      type,
      timestamp: Date.now(),
      duration: options.duration || configRef.current.defaultDuration,
      persistent: options.persistent || false,
      action: options.action || null,
      icon: options.icon || null,
      progress: 0
    };

    setToasts(prev => [...prev.slice(-configRef.current.maxNotifications + 1), toast]);

    // Auto-remove if not persistent
    if (!toast.persistent) {
      const timeout = setTimeout(() => {
        removeToast(id);
      }, toast.duration);

      toastTimeoutsRef.current.set(id, timeout);

      // Animate progress
      const progressInterval = setInterval(() => {
        setToasts(prev => prev.map(t => {
          if (t.id === id) {
            const elapsed = Date.now() - t.timestamp;
            const progress = Math.min(100, (elapsed / t.duration) * 100);
            return { ...t, progress };
          }
          return t;
        }));
      }, 50);

      setTimeout(() => {
        clearInterval(progressInterval);
      }, toast.duration);
    }

    // Trigger haptic feedback on mobile
    if (configRef.current.enableVibration && 'vibrate' in navigator) {
      const vibrationPattern = type === NOTIFICATION_TYPES.ERROR ? [200, 100, 200] :
                            type === NOTIFICATION_TYPES.SUCCESS ? [100] :
                            type === NOTIFICATION_TYPES.ACHIEVEMENT ? [100, 50, 100] :
                            [50];
      navigator.vibrate(vibrationPattern);
    }

    return id;
  }, [generateId]);

  // Remove toast
  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));

    if (toastTimeoutsRef.current.has(id)) {
      clearTimeout(toastTimeoutsRef.current.get(id));
      toastTimeoutsRef.current.delete(id);
    }
  }, []);

  // Clear all toasts
  const clearAllToasts = useCallback(() => {
    setToasts([]);
    toastTimeoutsRef.current.forEach(timeout => clearTimeout(timeout));
    toastTimeoutsRef.current.clear();
  }, []);

  // Show achievement
  const unlockAchievement = useCallback((achievementId, customData = {}) => {
    const progress = userProgressRef.current;
    if (progress.achievementsUnlocked.has(achievementId)) {
      return false; // Already unlocked
    }

    const achievement = ACHIEVEMENTS[achievementId];
    if (!achievement) return false;

    progress.achievementsUnlocked.add(achievementId);

    const unlockedAchievement = {
      ...achievement,
      ...customData,
      unlockedAt: Date.now(),
      sessionTime: Date.now() - progress.sessionStartTime
    };

    setAchievements(prev => [...prev, unlockedAchievement]);

    // Show achievement notification
    showToast(
      `🏆 Achievement Unlocked: ${achievement.title}`,
      NOTIFICATION_TYPES.ACHIEVEMENT,
      {
        duration: configRef.current.achievementDuration,
        icon: achievement.icon,
        persistent: true,
        action: {
          label: 'View Achievements',
          callback: () => {
            // Could open achievements modal
            console.log('View achievements clicked');
          }
        }
      }
    );

    return true;
  }, [showToast]);

  // Update status indicator
  const updateStatus = useCallback((key, status) => {
    setStatusIndicators(prev => ({
      ...prev,
      [key]: {
        ...status,
        lastUpdated: Date.now()
      }
    }));
  }, []);

  // Remove status indicator
  const removeStatus = useCallback((key) => {
    setStatusIndicators(prev => {
      const newStatus = { ...prev };
      delete newStatus[key];
      return newStatus;
    });
  }, []);

  // Track user progress
  const trackProgress = useCallback((action, data = {}) => {
    const progress = userProgressRef.current;
    progress.totalInteractions++;

    switch (action) {
      case 'planet_viewed':
        if (data.planet) {
          progress.planetsViewed.add(data.planet.name || data.planet.id);

          // Check achievements
          if (progress.planetsViewed.size === 1) {
            unlockAchievement('FIRST_PLANET');
          } else if (progress.planetsViewed.size === 8) {
            unlockAchievement('ALL_PLANETS');
          }

          showToast(`Now viewing ${data.planet.name}`, NOTIFICATION_TYPES.INFO, {
            duration: 2000,
            icon: '🪐'
          });
        }
        break;

      case 'planet_followed':
        if (data.planet) {
          progress.planetsFollowed.add(data.planet.name || data.planet.id);

          if (progress.planetsFollowed.size === 5) {
            unlockAchievement('FOLLOW_MASTER');
          }

          showToast(`Following ${data.planet.name}`, NOTIFICATION_TYPES.FOLLOW, {
            duration: 3000,
            icon: '📷'
          });

          updateStatus('followMode', {
            active: true,
            target: data.planet.name,
            type: 'success'
          });
        }
        break;

      case 'follow_stopped':
        updateStatus('followMode', {
          active: false,
          type: 'info'
        });
        showToast('Follow mode stopped', NOTIFICATION_TYPES.INFO, {
          duration: 2000
        });
        break;

      case 'keyboard_shortcut':
        if (data.shortcut) {
          progress.keyboardShortcutsUsed.add(data.shortcut);

          if (progress.keyboardShortcutsUsed.size >= 10) {
            unlockAchievement('CAMERA_WIZARD');
          }
        }
        break;

      case 'touch_gesture':
        if (data.gesture) {
          progress.touchGesturesUsed.add(data.gesture);

          if (progress.touchGesturesUsed.size >= 4) {
            unlockAchievement('TOUCH_MASTER');
          }
        }
        break;

      case 'speed_changed':
        if (data.speed >= 5) {
          unlockAchievement('SPEED_DEMON');
        }
        break;

      case 'performance_warning':
        if (data.fps < 30) {
          showToast('Performance warning: Low FPS detected', NOTIFICATION_TYPES.WARNING, {
            duration: 4000,
            icon: '⚠️'
          });

          updateStatus('performance', {
            active: true,
            fps: data.fps,
            type: 'warning'
          });
        }
        break;

      case 'error':
        showToast(data.message || 'An error occurred', NOTIFICATION_TYPES.ERROR, {
          duration: 6000,
          icon: '❌'
        });
        break;

      case 'success':
        showToast(data.message || 'Action completed successfully', NOTIFICATION_TYPES.SUCCESS, {
          duration: 3000,
          icon: '✅'
        });
        break;

      default:
        break;
    }
  }, [showToast, unlockAchievement, updateStatus]);

  // Show keyboard shortcut help
  const showKeyboardHelp = useCallback((shortcut) => {
    const shortcuts = {
      'F': 'Follow/Unfollow selected planet',
      'Space': 'Toggle animation',
      'R': 'Reset view',
      '/': 'Focus search',
      '+/-': 'Increase/Decrease animation speed',
      '1-8': 'Focus on planets Mercury-Neptune',
      '9': 'Focus on Sun',
      'Esc': 'Stop following/Deselect planet',
      'H': 'Show keyboard shortcuts'
    };

    const description = shortcuts[shortcut] || 'Unknown shortcut';
    showToast(`${shortcut}: ${description}`, NOTIFICATION_TYPES.KEYBOARD, {
      duration: 2000,
      icon: '⌨️'
    });
  }, [showToast]);

  // Show touch gesture feedback
  const showTouchFeedback = useCallback((gesture) => {
    const gestures = {
      'singleTap': 'Single tap - Select planet',
      'doubleTap': 'Double tap - Cinematic focus',
      'longPress': 'Long press - Toggle follow mode',
      'pinch': 'Pinch - Zoom in/out',
      'rotate': 'Two-finger rotate',
      'pan': 'Two-finger pan'
    };

    const description = gestures[gesture] || 'Touch gesture';
    showToast(description, NOTIFICATION_TYPES.TOUCH, {
      duration: 1500,
      icon: '👆'
    });
  }, [showToast]);

  // Show camera action feedback
  const showCameraFeedback = useCallback((action, data = {}) => {
    const messages = {
      'focus': `Focused on ${data.target}`,
      'cinematic': `Cinematic focus on ${data.target}`,
      'reset': 'View reset to default',
      'save': 'Camera position saved',
      'load': 'Camera position loaded'
    };

    const message = messages[action] || 'Camera action';
    showToast(message, NOTIFICATION_TYPES.CAMERA, {
      duration: 2000,
      icon: '🎥'
    });
  }, [showToast]);

  // Get user progress summary
  const getProgressSummary = useCallback(() => {
    const progress = userProgressRef.current;
    return {
      totalInteractions: progress.totalInteractions,
      planetsViewed: progress.planetsViewed.size,
      planetsFollowed: progress.planetsFollowed.size,
      keyboardShortcutsUsed: progress.keyboardShortcutsUsed.size,
      touchGesturesUsed: progress.touchGesturesUsed.size,
      achievementsUnlocked: progress.achievementsUnlocked.size,
      sessionTime: Date.now() - progress.sessionStartTime,
      totalAchievements: Object.keys(ACHIEVEMENTS).length
    };
  }, []);

  // Update configuration
  const updateConfig = useCallback((newConfig) => {
    configRef.current = { ...configRef.current, ...newConfig };
  }, []);

  // Clear status indicators that are too old
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      const maxAge = 30000; // 30 seconds

      setStatusIndicators(prev => {
        const newStatus = {};
        Object.entries(prev).forEach(([key, status]) => {
          if (now - status.lastUpdated < maxAge || status.persistent) {
            newStatus[key] = status;
          }
        });
        return newStatus;
      });
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      toastTimeoutsRef.current.forEach(timeout => clearTimeout(timeout));
      toastTimeoutsRef.current.clear();
    };
  }, []);

  return {
    // State
    notifications,
    achievements,
    toasts,
    statusIndicators,

    // Toast methods
    showToast,
    removeToast,
    clearAllToasts,

    // Achievement methods
    unlockAchievement,
    getProgressSummary,

    // Status methods
    updateStatus,
    removeStatus,

    // Progress tracking
    trackProgress,

    // Feedback methods
    showKeyboardHelp,
    showTouchFeedback,
    showCameraFeedback,

    // Configuration
    updateConfig,
    NOTIFICATION_TYPES,
    ACHIEVEMENTS
  };
};