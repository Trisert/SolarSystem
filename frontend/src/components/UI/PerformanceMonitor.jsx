import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import styles from '../../styles/modules/PerformanceMonitor.module.css';

const PerformanceMonitor = ({
  isVisible = false,
  onToggle,
  animationStats = null,
  cameraStats = null,
  memoryStats = null,
  renderStats = null,
  customMetrics = {}
}) => {
  const [expanded, setExpanded] = useState(false);
  const [selectedTab, setSelectedTab] = useState('overview');
  const [historyData, setHistoryData] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const frameTimeRef = useRef([]);
  const lastUpdateRef = useRef(Date.now());

  // Performance thresholds
  const thresholds = useMemo(() => ({
    fps: { good: 55, warning: 30, critical: 15 },
    frameTime: { good: 16, warning: 33, critical: 66 },
    memory: { good: 100, warning: 200, critical: 500 }, // MB
    drawCalls: { good: 50, warning: 100, critical: 200 },
    triangles: { good: 10000, warning: 50000, critical: 100000 }
  }), []);

  // Update history data
  useEffect(() => {
    if (!isVisible) return;

    const interval = setInterval(() => {
      const now = Date.now();
      const frameTime = animationStats?.frameTime || 16;
      const fps = animationStats?.fps || 60;
      const memory = memoryStats?.usedJSHeapSize ? memoryStats.usedJSHeapSize / 1024 / 1024 : 0;

      setHistoryData(prev => {
        const newData = [
          ...prev.slice(-59), // Keep last 60 data points (1 minute at 1-second intervals)
          {
            timestamp: now,
            fps,
            frameTime,
            memory,
            drawCalls: renderStats?.drawCalls || 0,
            triangles: renderStats?.triangles || 0
          }
        ];
        return newData;
      });

      // Check for performance alerts
      checkPerformanceAlerts(fps, frameTime, memory);
    }, 1000);

    return () => clearInterval(interval);
  }, [isVisible, animationStats, memoryStats, renderStats, thresholds]);

  // Check for performance alerts
  const checkPerformanceAlerts = useCallback((fps, frameTime, memory) => {
    const newAlerts = [];
    const now = Date.now();

    // FPS alerts
    if (fps < thresholds.fps.critical) {
      newAlerts.push({
        id: `fps-critical-${now}`,
        type: 'critical',
        message: `Critical: FPS dropped to ${fps.toFixed(1)}`,
        timestamp: now
      });
    } else if (fps < thresholds.fps.warning) {
      newAlerts.push({
        id: `fps-warning-${now}`,
        type: 'warning',
        message: `Warning: FPS dropped to ${fps.toFixed(1)}`,
        timestamp: now
      });
    }

    // Frame time alerts
    if (frameTime > thresholds.frameTime.critical) {
      newAlerts.push({
        id: `frame-critical-${now}`,
        type: 'critical',
        message: `Critical: Frame time ${frameTime.toFixed(1)}ms`,
        timestamp: now
      });
    }

    // Memory alerts
    if (memory > thresholds.memory.critical) {
      newAlerts.push({
        id: `memory-critical-${now}`,
        type: 'critical',
        message: `Critical: Memory usage ${memory.toFixed(1)}MB`,
        timestamp: now
      });
    }

    setAlerts(prev => [...prev.slice(-9), ...newAlerts]); // Keep last 10 alerts
  }, [thresholds]);

  // Get status color based on value and thresholds
  const getStatusColor = useCallback((value, type) => {
    const threshold = thresholds[type];
    if (value >= threshold.good) return 'good';
    if (value >= threshold.warning) return 'warning';
    return 'critical';
  }, [thresholds]);

  // Format memory size
  const formatMemory = useCallback((bytes) => {
    const mb = bytes / 1024 / 1024;
    if (mb > 1024) {
      return `${(mb / 1024).toFixed(1)} GB`;
    }
    return `${mb.toFixed(1)} MB`;
  }, []);

  // Format time
  const formatTime = useCallback((ms) => {
    if (ms < 1) return `${(ms * 1000).toFixed(0)}μs`;
    if (ms < 1000) return `${ms.toFixed(1)}ms`;
    return `${(ms / 1000).toFixed(2)}s`;
  }, []);

  // Calculate averages and stats
  const statistics = useMemo(() => {
    if (historyData.length === 0) return null;

    const recentData = historyData.slice(-30); // Last 30 seconds
    const avgFps = recentData.reduce((sum, d) => sum + d.fps, 0) / recentData.length;
    const avgFrameTime = recentData.reduce((sum, d) => sum + d.frameTime, 0) / recentData.length;
    const avgMemory = recentData.reduce((sum, d) => sum + d.memory, 0) / recentData.length;
    const minFps = Math.min(...recentData.map(d => d.fps));
    const maxFrameTime = Math.max(...recentData.map(d => d.frameTime));

    return {
      avgFps: avgFps.toFixed(1),
      avgFrameTime: avgFrameTime.toFixed(1),
      avgMemory: avgMemory.toFixed(1),
      minFps: minFps.toFixed(1),
      maxFrameTime: maxFrameTime.toFixed(1)
    };
  }, [historyData]);

  // Performance recommendations
  const recommendations = useMemo(() => {
    const recommendations = [];
    const currentFps = animationStats?.fps || 60;
    const currentMemory = memoryStats?.usedJSHeapSize ? memoryStats.usedJSHeapSize / 1024 / 1024 : 0;
    const drawCalls = renderStats?.drawCalls || 0;

    if (currentFps < 30) {
      recommendations.push({
        type: 'critical',
        title: 'Low FPS Detected',
        solutions: [
          'Reduce number of visible planets',
          'Disable planet textures',
          'Lower render quality',
          'Close other browser tabs'
        ]
      });
    }

    if (currentMemory > 200) {
      recommendations.push({
        type: 'warning',
        title: 'High Memory Usage',
        solutions: [
          'Clear browser cache',
          'Restart the application',
          'Disable high-resolution textures'
        ]
      });
    }

    if (drawCalls > 100) {
      recommendations.push({
        type: 'info',
        title: 'Optimization Opportunity',
        solutions: [
          'Enable frustum culling',
          'Use LOD (Level of Detail)',
          'Reduce particle effects'
        ]
      });
    }

    return recommendations;
  }, [animationStats, memoryStats, renderStats]);

  if (!isVisible) return null;

  return (
    <div className={`${styles.performanceMonitor} ${expanded ? styles.expanded : ''}`}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.title}>
          <span className={styles.icon}>📊</span>
          Performance Monitor
        </div>
        <div className={styles.controls}>
          <button
            className={styles.expandButton}
            onClick={() => setExpanded(!expanded)}
            aria-label={expanded ? 'Collapse' : 'Expand'}
          >
            {expanded ? '−' : '+'}
          </button>
          <button
            className={styles.closeButton}
            onClick={onToggle}
            aria-label="Close"
          >
            ×
          </button>
        </div>
      </div>

      {/* Compact View */}
      {!expanded && (
        <div className={styles.compactView}>
          <div className={styles.metric}>
            <span className={styles.label}>FPS</span>
            <span className={`${styles.value} ${styles[getStatusColor(animationStats?.fps || 60, 'fps')]}`}>
              {(animationStats?.fps || 60).toFixed(0)}
            </span>
          </div>
          <div className={styles.metric}>
            <span className={styles.label}>Frame</span>
            <span className={`${styles.value} ${styles[getStatusColor(animationStats?.frameTime || 16, 'frameTime')]}`}>
              {(animationStats?.frameTime || 16).toFixed(1)}ms
            </span>
          </div>
          <div className={styles.metric}>
            <span className={styles.label}>Memory</span>
            <span className={`${styles.value} ${styles[getStatusColor(
              (memoryStats?.usedJSHeapSize || 0) / 1024 / 1024, 'memory'
            )]}`}>
              {formatMemory(memoryStats?.usedJSHeapSize || 0)}
            </span>
          </div>
        </div>
      )}

      {/* Expanded View */}
      {expanded && (
        <div className={styles.expandedView}>
          {/* Tabs */}
          <div className={styles.tabs}>
            {['overview', 'detailed', 'history', 'alerts'].map(tab => (
              <button
                key={tab}
                className={`${styles.tab} ${selectedTab === tab ? styles.active : ''}`}
                onClick={() => setSelectedTab(tab)}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className={styles.tabContent}>
            {/* Overview Tab */}
            {selectedTab === 'overview' && (
              <div className={styles.overview}>
                <div className={styles.metricsGrid}>
                  <div className={styles.metricCard}>
                    <h4>Frame Rate</h4>
                    <div className={`${styles.metricValue} ${styles[getStatusColor(animationStats?.fps || 60, 'fps')]}`}>
                      {(animationStats?.fps || 60).toFixed(1)} FPS
                    </div>
                    <div className={styles.metricDetail}>
                      Avg: {statistics?.avgFps || 'N/A'} | Min: {statistics?.minFps || 'N/A'}
                    </div>
                  </div>

                  <div className={styles.metricCard}>
                    <h4>Frame Time</h4>
                    <div className={`${styles.metricValue} ${styles[getStatusColor(animationStats?.frameTime || 16, 'frameTime')]}`}>
                      {formatTime(animationStats?.frameTime || 16)}
                    </div>
                    <div className={styles.metricDetail}>
                      Avg: {statistics?.avgFrameTime || 'N/A'}ms | Max: {statistics?.maxFrameTime || 'N/A'}ms
                    </div>
                  </div>

                  <div className={styles.metricCard}>
                    <h4>Memory Usage</h4>
                    <div className={`${styles.metricValue} ${styles[getStatusColor(
                      (memoryStats?.usedJSHeapSize || 0) / 1024 / 1024, 'memory'
                    )]}`}>
                      {formatMemory(memoryStats?.usedJSHeapSize || 0)}
                    </div>
                    <div className={styles.metricDetail}>
                      Total: {formatMemory(memoryStats?.totalJSHeapSize || 0)} |
                      Limit: {formatMemory(memoryStats?.jsHeapSizeLimit || 0)}
                    </div>
                  </div>

                  <div className={styles.metricCard}>
                    <h4>Rendering</h4>
                    <div className={styles.metricValue}>
                      {renderStats?.drawCalls || 0} Draw Calls
                    </div>
                    <div className={styles.metricDetail}>
                      Triangles: {renderStats?.triangles?.toLocaleString() || 'N/A'}
                    </div>
                  </div>
                </div>

                {/* Performance Score */}
                <div className={styles.performanceScore}>
                  <h4>Overall Performance Score</h4>
                  <div className={styles.scoreBar}>
                    <div
                      className={styles.scoreFill}
                      style={{
                        width: `${Math.min(100, (animationStats?.fps || 60) / 60 * 100)}%`,
                        backgroundColor: getStatusColor((animationStats?.fps || 60), 'fps') === 'good' ? '#10b981' :
                                        getStatusColor((animationStats?.fps || 60), 'fps') === 'warning' ? '#f59e0b' : '#ef4444'
                      }}
                    />
                  </div>
                  <span className={styles.scoreText}>
                    {Math.round((animationStats?.fps || 60) / 60 * 100)}%
                  </span>
                </div>
              </div>
            )}

            {/* Detailed Tab */}
            {selectedTab === 'detailed' && (
              <div className={styles.detailed}>
                <h4>System Information</h4>
                <div className={styles.infoGrid}>
                  <div className={styles.infoItem}>
                    <span className={styles.infoLabel}>Browser:</span>
                    <span className={styles.infoValue}>{navigator.userAgent.split(' ').slice(-2).join(' ')}</span>
                  </div>
                  <div className={styles.infoItem}>
                    <span className={styles.infoLabel}>Platform:</span>
                    <span className={styles.infoValue}>{navigator.platform}</span>
                  </div>
                  <div className={styles.infoItem}>
                    <span className={styles.infoLabel}>Cores:</span>
                    <span className={styles.infoValue}>{navigator.hardwareConcurrency || 'N/A'}</span>
                  </div>
                  <div className={styles.infoItem}>
                    <span className={styles.infoLabel}>WebGL:</span>
                    <span className={styles.infoValue}>
                      {(() => {
                        const canvas = document.createElement('canvas');
                        const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
                        return gl ? 'Supported' : 'Not Supported';
                      })()}
                    </span>
                  </div>
                </div>

                <h4>Camera Statistics</h4>
                <div className={styles.infoGrid}>
                  {cameraStats && Object.entries(cameraStats).map(([key, value]) => (
                    <div key={key} className={styles.infoItem}>
                      <span className={styles.infoLabel}>{key}:</span>
                      <span className={styles.infoValue}>{typeof value === 'number' ? value.toFixed(2) : value}</span>
                    </div>
                  ))}
                </div>

                <h4>Custom Metrics</h4>
                <div className={styles.infoGrid}>
                  {Object.entries(customMetrics).map(([key, value]) => (
                    <div key={key} className={styles.infoItem}>
                      <span className={styles.infoLabel}>{key}:</span>
                      <span className={styles.infoValue}>{typeof value === 'number' ? value.toFixed(2) : value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* History Tab */}
            {selectedTab === 'history' && (
              <div className={styles.history}>
                <h4>Performance History (Last 60 seconds)</h4>
                <div className={styles.charts}>
                  <div className={styles.chart}>
                    <h5>FPS Over Time</h5>
                    <div className={styles.chartArea}>
                      {historyData.slice(-20).map((data, index) => (
                        <div
                          key={index}
                          className={`${styles.chartBar} ${styles[getStatusColor(data.fps, 'fps')]}`}
                          style={{
                            height: `${Math.min(100, (data.fps / 60) * 100)}%`,
                            left: `${(index / 20) * 100}%`
                          }}
                        />
                      ))}
                    </div>
                  </div>

                  <div className={styles.chart}>
                    <h5>Frame Time Over Time</h5>
                    <div className={styles.chartArea}>
                      {historyData.slice(-20).map((data, index) => (
                        <div
                          key={index}
                          className={`${styles.chartBar} ${styles[getStatusColor(data.frameTime, 'frameTime')]}`}
                          style={{
                            height: `${Math.min(100, (data.frameTime / 66) * 100)}%`,
                            left: `${(index / 20) * 100}%`
                          }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Alerts Tab */}
            {selectedTab === 'alerts' && (
              <div className={styles.alerts}>
                <h4>Performance Alerts</h4>
                {alerts.length === 0 ? (
                  <p className={styles.noAlerts}>No recent alerts. Performance is optimal!</p>
                ) : (
                  <div className={styles.alertsList}>
                    {alerts.slice(-10).reverse().map(alert => (
                      <div key={alert.id} className={`${styles.alert} ${styles[alert.type]}`}>
                        <span className={styles.alertTime}>
                          {new Date(alert.timestamp).toLocaleTimeString()}
                        </span>
                        <span className={styles.alertMessage}>{alert.message}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Recommendations */}
                {recommendations.length > 0 && (
                  <div className={styles.recommendations}>
                    <h4>Recommendations</h4>
                    {recommendations.map((rec, index) => (
                      <div key={index} className={`${styles.recommendation} ${styles[rec.type]}`}>
                        <h5>{rec.title}</h5>
                        <ul>
                          {rec.solutions.map((solution, idx) => (
                            <li key={idx}>{solution}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// Mini performance widget for inline display
export const PerformanceWidget = ({
  fps,
  frameTime,
  memory,
  onClick,
  compact = true
}) => {
  const getStatusClass = (value, type, thresholds) => {
    if (type === 'fps') {
      if (value >= 55) return 'good';
      if (value >= 30) return 'warning';
      return 'critical';
    }
    if (type === 'frameTime') {
      if (value <= 16) return 'good';
      if (value <= 33) return 'warning';
      return 'critical';
    }
    return 'good';
  };

  if (compact) {
    return (
      <div className={styles.performanceWidget} onClick={onClick}>
        <span className={`${styles.widgetValue} ${styles[getStatusClass(fps || 60, 'fps')]}`}>
          {(fps || 60).toFixed(0)} FPS
        </span>
      </div>
    );
  }

  return (
    <div className={styles.performanceWidgetExpanded} onClick={onClick}>
      <div className={styles.widgetMetric}>
        <span className={styles.widgetLabel}>FPS</span>
        <span className={`${styles.widgetValue} ${styles[getStatusClass(fps || 60, 'fps')]}`}>
          {(fps || 60).toFixed(0)}
        </span>
      </div>
      <div className={styles.widgetMetric}>
        <span className={styles.widgetLabel}>Frame</span>
        <span className={`${styles.widgetValue} ${styles[getStatusClass(frameTime || 16, 'frameTime')]}`}>
          {(frameTime || 16).toFixed(1)}ms
        </span>
      </div>
      <div className={styles.widgetMetric}>
        <span className={styles.widgetLabel}>Memory</span>
        <span className={styles.widgetValue}>
          {memory ? `${(memory / 1024 / 1024).toFixed(1)}MB` : 'N/A'}
        </span>
      </div>
    </div>
  );
};

export default PerformanceMonitor;