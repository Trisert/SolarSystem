export class UIController {
  constructor(app) {
    this.app = app;
    this.lastHoveredPlanet = null;
    this.setupControls();
  }

  setupControls() {
    // Speed slider
    const speedSlider = document.getElementById('speed-slider');
    const speedValue = document.getElementById('speed-value');

    speedSlider.addEventListener('input', (e) => {
      const speed = parseFloat(e.target.value);
      this.app.setAnimationSpeed(speed);
      speedValue.textContent = speed.toFixed(1) + 'x';
    });

    // Show orbits checkbox
    const showOrbits = document.getElementById('show-orbits');
    showOrbits.addEventListener('change', (e) => {
      this.app.solarSystem.toggleOrbits(e.target.checked);
    });

    // Show labels checkbox
    const showLabels = document.getElementById('show-labels');
    showLabels.addEventListener('change', (e) => {
      this.app.solarSystem.toggleLabels(e.target.checked);
    });

    // Realistic scale checkbox
    const realisticScale = document.getElementById('realistic-scale');
    realisticScale.addEventListener('change', (e) => {
      this.app.solarSystem.toggleRealisticScale(e.target.checked);
    });

    // Reset view button
    const resetView = document.getElementById('reset-view');
    resetView.addEventListener('click', () => {
      this.app.resetView();
    });

    // Toggle animation button
    const toggleAnimation = document.getElementById('toggle-animation');
    toggleAnimation.addEventListener('click', () => {
      const isAnimating = this.app.toggleAnimation();
      toggleAnimation.textContent = isAnimating ? 'Pause' : 'Play';
    });

    // Follow button
    const followButton = document.getElementById('follow-button');
    followButton.addEventListener('click', () => {
      this.handleFollowButtonClick();
    });

    // Keyboard controls
    document.addEventListener('keydown', (e) => {
      switch(e.key) {
        case ' ':
          e.preventDefault();
          const isAnimating = this.app.toggleAnimation();
          toggleAnimation.textContent = isAnimating ? 'Pause' : 'Play';
          break;
        case 'r':
          this.app.resetView();
          break;
        case 'o':
          showOrbits.checked = !showOrbits.checked;
          this.app.solarSystem.toggleOrbits(showOrbits.checked);
          break;
        case 'l':
          showLabels.checked = !showLabels.checked;
          this.app.solarSystem.toggleLabels(showLabels.checked);
          break;
        case 'f':
          e.preventDefault();
          this.handleFollowKey();
          break;
      }
    });

    // Mouse wheel zoom control
    this.app.canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      const delta = e.deltaY > 0 ? 1.1 : 0.9;
      const currentDistance = this.app.camera.position.length();
      const newDistance = currentDistance * delta;

      if (newDistance >= this.app.controls.minDistance && newDistance <= this.app.controls.maxDistance) {
        const direction = this.app.camera.position.clone().normalize();
        this.app.camera.position.copy(direction.multiplyScalar(newDistance));
      }
    });
  }

  handleFollowButtonClick() {
    if (this.app.isFollowing) {
      this.app.stopFollowing();
      this.updateFollowButton(false);
      this.showNotification('Follow mode stopped');
    } else {
      // Try to follow the currently hovered planet or the last known planet
      const targetPlanet = this.app.hoveredPlanet || this.lastHoveredPlanet;

      if (targetPlanet) {
        const isFollowing = this.app.toggleFollowMode(targetPlanet);
        this.updateFollowButton(isFollowing);
        this.showNotification(`Now following ${targetPlanet.name}`);
      } else {
        this.showNotification('Please hover over or select a planet first', 3000, 'warning');
      }
    }
  }

  handleFollowKey() {
    if (this.app.isFollowing) {
      this.app.stopFollowing();
      this.updateFollowButton(false);
      this.showNotification('Follow mode stopped');
    } else {
      // Try to follow the currently hovered planet
      const targetPlanet = this.app.hoveredPlanet;

      if (targetPlanet) {
        const isFollowing = this.app.toggleFollowMode(targetPlanet);
        this.updateFollowButton(isFollowing);
        this.showNotification(`Now following ${targetPlanet.name}`);
      } else {
        this.showNotification('Please hover over a planet and press F', 3000, 'warning');
      }
    }
  }

  updateFollowButton(isFollowing) {
    const followButton = document.getElementById('follow-button');
    if (isFollowing) {
      followButton.textContent = 'Stop Following';
      followButton.classList.add('following');
    } else {
      followButton.innerHTML = 'Follow Selected Planet <span class="keyboard-hint">F</span>';
      followButton.classList.remove('following');
    }
  }

  updateLastHoveredPlanet(planet) {
    this.lastHoveredPlanet = planet;
  }

  showNotification(message, duration = 3000, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;

    const bgColor = type === 'warning' ? 'rgba(255, 193, 7, 0.9)' :
                    type === 'error' ? 'rgba(220, 53, 69, 0.9)' :
                    'rgba(0, 0, 0, 0.8)';

    notification.style.cssText = `
      position: fixed;
      bottom: 20px;
      left: 50%;
      transform: translateX(-50%);
      background: ${bgColor};
      color: white;
      padding: 12px 24px;
      border-radius: 4px;
      z-index: 10000;
      font-size: 14px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
    `;

    document.body.appendChild(notification);

    setTimeout(() => {
      notification.style.opacity = '0';
      notification.style.transition = 'opacity 0.3s ease-out';
      setTimeout(() => {
        if (document.body.contains(notification)) {
          document.body.removeChild(notification);
        }
      }, 300);
    }, duration);
  }
}