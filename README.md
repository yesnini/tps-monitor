# TPS Monitor Tool

This tool monitors the `blockTps` from the configured API every 10 seconds, visualizes it on a chart, and logs data for 24 hours.

## Features
- **Real-time Monitoring**: Fetches data every 10s.
- **Visualization**: Displays a line chart of TPS over the last 24 hours.
- **Logging**:
  - `logs/tps_data_YYYY-MM-DD.csv`: Records timestamp, TPS value, and difference from the previous value.
  - `stats/daily_stats.txt`: Records the daily average TPS.
- **Automation**:
  - Every 24 hours, it automatically takes a full-page screenshot of the chart.
  - Saves screenshots to the `screenshots/` directory.

## Setup & Run

1.  **Install Dependencies** (if not already done):
    ```bash
    npm install
    ```

2.  **Start the Tool**:
    ```bash
    npm start
    ```
    Or directly:
    ```bash
    node index.js
    ```

3.  **View the Dashboard**:
    Open your browser and visit: `http://localhost:3000`

## Directory Structure
- `logs/`: CSV logs of all data points.
- `screenshots/`: Daily screenshots.
- `stats/`: Daily summary statistics.
- `public/`: Frontend files.
- `index.js`: Main server logic.

## Notes
- The tool must be kept running to collect data.
- It requires an internet connection to fetch the API.
