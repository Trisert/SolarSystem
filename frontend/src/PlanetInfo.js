export class PlanetInfo {
  constructor() {
    this.infoPanel = document.getElementById('info-panel');
    this.planetName = document.getElementById('planet-name');
    this.planetRadius = document.getElementById('planet-radius');
    this.planetDistance = document.getElementById('planet-distance');
    this.planetPeriod = document.getElementById('planet-period');
    this.planetRotation = document.getElementById('planet-rotation');
  }

  showPlanetInfo(planetData) {
    if (planetData.isSun) {
      this.displaySunInfo();
    } else {
      this.displayPlanetInfo(planetData);
    }
    this.infoPanel.style.display = 'block';
  }

  hidePlanetInfo() {
    this.infoPanel.style.display = 'none';
  }

  displaySunInfo() {
    this.planetName.textContent = 'Sun';
    this.planetRadius.textContent = '696,340 km';
    this.planetDistance.textContent = 'Center of Solar System';
    this.planetPeriod.textContent = 'N/A';
    this.planetRotation.textContent = '25-35 Earth days';
  }

  displayPlanetInfo(planetData) {
    const data = planetData.data;

    this.planetName.textContent = data.name;
    this.planetRadius.textContent = `${(data.radius * 6371).toFixed(0)} km`;
    this.planetDistance.textContent = `${(data.distance * 10).toFixed(1)} million km`;
    this.planetPeriod.textContent = `${(365.25 / data.orbitalSpeed).toFixed(1)} Earth days`;
    this.planetRotation.textContent = `${(24 / Math.abs(data.rotationSpeed)).toFixed(1)} hours`;
  }
}