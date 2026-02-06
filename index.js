const express = require('express');
const axios = require('axios');
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');

const app = express();
const PORT = 3001; // Changed to 3001 to avoid EADDRINUSE
const API_URL = 'http://scan.test.xjshutu.com/api/dashboard/trend?blockchainId=1421496640624754688&span=86400';
const INTERVAL_MS = 10000; // 10 seconds
const CYCLE_DURATION_MS = 24 * 60 * 60 * 1000; // 24 hours

// Ensure directories exist
const DIRS = ['logs', 'screenshots', 'stats'];
DIRS.forEach(dir => {
    if (!fs.existsSync(path.join(__dirname, dir))) {
        fs.mkdirSync(path.join(__dirname, dir));
    }
});

// State
let dataHistory = []; // Stores { timestamp, tps, diff }
let lastTps = null;
let cycleStartTime = Date.now();

// Serve static files (frontend)
app.use(express.static('public'));

// API to get current data history
app.get('/api/history', (req, res) => {
    res.json(dataHistory);
});

// Function to fetch data
async function fetchData() {
    try {
        const response = await axios.get(API_URL);
        const data = response.data;
        
        if (data.code === "0" && data.data) {
            const currentTps = parseFloat(data.data.blockTps);
            const timestamp = Date.now();
            let diff = 0;
            
            if (lastTps !== null) {
                diff = currentTps - lastTps;
            }
            
            // Log entry
            // Keep diff as number in memory for chart, but format for log
            const entry = { timestamp, tps: currentTps, diff: parseFloat(diff.toFixed(3)) };
            dataHistory.push(entry);
            lastTps = currentTps;

            // Log to file
            const dateStr = new Date(timestamp).toISOString().split('T')[0];
            const logFile = path.join(__dirname, 'logs', `tps_data_${dateStr}.txt`);
            const logLine = `${timestamp},${currentTps},${diff.toFixed(3)}\n`;
            
            // Add header if file doesn't exist
            if (!fs.existsSync(logFile)) {
                fs.writeFileSync(logFile, 'Timestamp,BlockTPS,Diff\n');
            }
            fs.appendFileSync(logFile, logLine);
            
            console.log(`Fetched: TPS=${currentTps}, Diff=${diff.toFixed(3)}`);

            // Check if 24h cycle is complete
            if (Date.now() - cycleStartTime >= CYCLE_DURATION_MS) {
                await handleCycleCompletion();
            }
        } else {
            console.error('API Error:', data.message);
        }
    } catch (error) {
        console.error('Fetch Error:', error.message);
    }
}

// Function to handle 24h cycle completion
async function handleCycleCompletion() {
    console.log('Completing 24h cycle...');
    const now = new Date();
    const dateStr = now.toISOString().replace(/:/g, '-').split('.')[0]; // Safe filename
    
    // 1. Calculate Average
    let sumTps = 0;
    if (dataHistory.length > 0) {
        sumTps = dataHistory.reduce((acc, curr) => acc + curr.tps, 0);
        const avgTps = sumTps / dataHistory.length;
        
        // Save stats
        const statsFile = path.join(__dirname, 'stats', 'daily_stats.txt');
        const statLine = `Date: ${now.toISOString()}, Average TPS: ${avgTps.toFixed(4)}, Data Points: ${dataHistory.length}\n`;
        fs.appendFileSync(statsFile, statLine);
        console.log(`Stats saved: Avg TPS ${avgTps.toFixed(4)}`);
    }

    // 2. Take Screenshot
    try {
        const browser = await puppeteer.launch({ headless: 'new' });
        const page = await browser.newPage();
        
        // Revert to standard wide viewport for screenshot
        await page.setViewport({ width: 1920, height: 1080 });
        
        await page.goto(`http://localhost:${PORT}`, { waitUntil: 'networkidle0' });
        
        // Wait a bit for chart to render fully
        await new Promise(r => setTimeout(r, 2000));
        
        const screenshotPath = path.join(__dirname, 'screenshots', `screenshot_${dateStr}.png`);
        await page.screenshot({ path: screenshotPath, fullPage: true });
        console.log(`Screenshot saved to ${screenshotPath}`);
        
        await browser.close();
    } catch (err) {
        console.error('Screenshot failed:', err);
    }

    // 3. Reset Cycle
    dataHistory = []; // Clear memory history for the new cycle
    lastTps = null;   // Reset last TPS? Or keep it for continuity? Keeping it is better.
    // Actually, if we clear history, the chart resets. The user said "page needs to display 24h data".
    // If we clear it, the chart becomes empty. 
    // Maybe we should keep the last data point or just let it fill up again.
    // "Every 24 hours automatically screenshot... and record".
    // It implies a report generation. I'll clear the history to start a fresh chart for the next day.
    cycleStartTime = Date.now();
}

// Start Server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
    
    // Initial fetch
    fetchData();
    
    // Start polling
    setInterval(fetchData, INTERVAL_MS);
});
