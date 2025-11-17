export class APIController {
  constructor() {
    this.baseURL = '/api';
  }

  async fetchPlanetData() {
    try {
      const response = await fetch(`${this.baseURL}/planets`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Failed to fetch planet data:', error);
      throw error;
    }
  }

  async fetchPlanetPositions() {
    try {
      const response = await fetch(`${this.baseURL}/positions`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('Failed to fetch planet positions:', error);
      throw error;
    }
  }

  async fetchPlanetInfo(planetName) {
    try {
      const response = await fetch(`${this.baseURL}/planets/${planetName.toLowerCase()}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error(`Failed to fetch data for ${planetName}:`, error);
      throw error;
    }
  }

  async updatePlanetData(planetName, data) {
    try {
      const response = await fetch(`${this.baseURL}/planets/${planetName.toLowerCase()}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data)
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error(`Failed to update data for ${planetName}:`, error);
      throw error;
    }
  }

  // WebSocket connection for real-time updates
  connectRealTime(callback) {
    if (typeof WebSocket === 'undefined') {
      console.warn('WebSocket not supported');
      return null;
    }

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws`;

    try {
      const ws = new WebSocket(wsUrl);

      ws.onopen = () => {
        console.log('Connected to real-time updates');
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          callback(data);
        } catch (error) {
          console.error('Failed to parse WebSocket message:', error);
        }
      };

      ws.onclose = () => {
        console.log('Disconnected from real-time updates');
        // Attempt to reconnect after 5 seconds
        setTimeout(() => this.connectRealTime(callback), 5000);
      };

      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
      };

      return ws;
    } catch (error) {
      console.error('Failed to create WebSocket connection:', error);
      return null;
    }
  }
}