// Global variables
let uptimeSeconds = 0;
let isPaused = false;
let updateInterval;
let cpuUsage = 0;
let ramUsage = 0;
let diskUsage = 36.25; // 14.5 / 40 * 100
let totalRam = 2.0;
let isSpikeActive = false;

// Initialize the dashboard
document.addEventListener('DOMContentLoaded', function() {
    startMonitoring();
    addLog('INFO', 'Dashboard initialisé avec succès');
});

// Start monitoring with automatic updates
function startMonitoring() {
    updateInterval = setInterval(updateMetrics, 2000);
    updateUptime();
}

// Update system metrics
function updateMetrics() {
    if (isPaused || isSpikeActive) return;

    // Simulate CPU usage (random between 10% and 50%)
    cpuUsage = Math.floor(Math.random() * 40) + 10;

    // Simulate RAM usage (random between 0.5 and 1.5 GB)
    ramUsage = (Math.random() * 1.0 + 0.5).toFixed(1);

    // Update UI
    updateGauge('cpu', cpuUsage, '%');
    updateGauge('ram', (ramUsage / totalRam * 100).toFixed(1), `${ramUsage} Go / ${totalRam} Go`);
    updateGauge('disk', diskUsage, '14.5 Go / 40 Go');

    // Log normal CPU usage
    if (cpuUsage > 40) {
        addLog('WARN', `CPU load élevé détecté (${cpuUsage}%)`);
    }
}

// Update individual gauge
function updateGauge(type, value, displayValue) {
    const bar = document.getElementById(`${type}-bar`);
    const valueDisplay = document.getElementById(`${type}-value`);

    bar.style.width = `${value}%`;
    valueDisplay.textContent = displayValue;

    // Update color based on thresholds
    bar.classList.remove('warning', 'critical');
    if (value > 85) {
        bar.classList.add('critical');
    } else if (value > 60) {
        bar.classList.add('warning');
    }

    // Update global status badge
    updateGlobalStatus();
}

// Update global status badge
function updateGlobalStatus() {
    const statusBadge = document.getElementById('status-badge');
    const ramPercent = (ramUsage / totalRam * 100);

    if (cpuUsage > 85 || ramPercent > 85) {
        statusBadge.textContent = 'Surcharge';
        statusBadge.classList.remove('online');
        statusBadge.classList.add('overload');
    } else {
        statusBadge.textContent = 'En ligne';
        statusBadge.classList.remove('overload');
        statusBadge.classList.add('online');
    }
}

// Update uptime counter
function updateUptime() {
    setInterval(() => {
        if (!isPaused) {
            uptimeSeconds++;
            const hours = Math.floor(uptimeSeconds / 3600);
            const minutes = Math.floor((uptimeSeconds % 3600) / 60);
            const seconds = uptimeSeconds % 60;

            const uptimeDisplay = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
            document.getElementById('uptime-counter').textContent = uptimeDisplay;
        }
    }, 1000);
}

// Restart service simulation
function restartService(serviceName) {
    const statusElement = document.getElementById(`${serviceName}-status`);
    const originalStatus = statusElement.textContent;
    const originalClass = statusElement.className;

    // Set to restarting state
    statusElement.textContent = 'Redémarrage...';
    statusElement.className = 'service-status restarting';

    addLog('INFO', `Redémarrage de ${serviceName}.service initié`);

    // Simulate restart delay
    setTimeout(() => {
        statusElement.textContent = 'Actif';
        statusElement.className = 'service-status active';
        addLog('INFO', `${serviceName}.service redémarré avec succès`);
    }, 2000);
}

// Simulate load spike
function simulateSpike() {
    if (isSpikeActive) return;

    isSpikeActive = true;
    addLog('WARN', 'Pic de charge simulé initié');

    // Spike CPU and RAM to > 90%
    cpuUsage = 95;
    ramUsage = 1.9;

    updateGauge('cpu', cpuUsage, '%');
    updateGauge('ram', (ramUsage / totalRam * 100).toFixed(1), `${ramUsage} Go / ${totalRam} Go`);

    addLog('ERROR', 'CPU utilisation critique (95%)');
    addLog('ERROR', 'Mémoire critique (95%)');

    // Return to normal after 5 seconds
    setTimeout(() => {
        isSpikeActive = false;
        addLog('INFO', 'Pic de charge terminé, retour à la normale');
        updateMetrics();
    }, 5000);
}

// Toggle pause/resume
function togglePause() {
    isPaused = !isPaused;
    const pauseBtn = document.getElementById('pause-btn');

    if (isPaused) {
        pauseBtn.textContent = 'Reprendre';
        addLog('INFO', 'Monitoring mis en pause');
    } else {
        pauseBtn.textContent = 'Pause';
        addLog('INFO', 'Monitoring repris');
        updateMetrics();
    }
}

// Add log entry
function addLog(level, message) {
    const logsConsole = document.getElementById('logs-console');
    const now = new Date();
    const timestamp = now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    const logEntry = document.createElement('div');
    logEntry.className = `log-entry ${level.toLowerCase()}`;
    logEntry.textContent = `[${timestamp}] ${level}: ${message}`;

    logsConsole.appendChild(logEntry);

    // Keep only last 15 log entries
    while (logsConsole.children.length > 15) {
        logsConsole.removeChild(logsConsole.firstChild);
    }

    // Auto-scroll to bottom
    logsConsole.scrollTop = logsConsole.scrollHeight;
}
