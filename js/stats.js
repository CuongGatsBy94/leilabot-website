/**
 * @Author: Your name
 * @Date:   2025-10-26 03:18:15
 * @Last Modified by:   Your name
 * @Last Modified time: 2025-10-26 03:30:17
 */
/**
 * Stats Manager - Xử lý thống kê thời gian thực
 */
class StatsManager {
    constructor() {
        this.stats = {
            servers: 0,
            users: 0,
            commands: 0,
            uptime: '0'
        };
        this.isLive = false;
    }

    async initialize() {
        await this.loadStats();
        this.startLiveUpdates();
    }

    async loadStats() {
        try {
            // Trong thực tế, đây sẽ là API call đến backend
            const response = await this.fetchLiveStats();
            this.stats = response;
            this.updateDisplay();
        } catch (error) {
            console.error('Error loading stats:', error);
            // Fallback data
            this.stats = {
                servers: 127,
                users: 12543,
                commands: 89234,
                uptime: '99.8%'
            };
            this.updateDisplay();
        }
    }

    async fetchLiveStats() {
        // Simulate API call to your backend
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    servers: 127 + Math.floor(Math.random() * 10),
                    users: 12543 + Math.floor(Math.random() * 100),
                    commands: 89234 + Math.floor(Math.random() * 500),
                    uptime: '99.8%',
                    ping: Math.floor(Math.random() * 50) + 20,
                    memory: Math.floor(Math.random() * 200) + 400,
                    cpu: Math.floor(Math.random() * 20) + 10
                });
            }, 800);
        });
    }

    updateDisplay() {
        // Update main stats
        if (document.getElementById('statServers')) {
            document.getElementById('statServers').textContent = this.stats.servers.toLocaleString();
        }
        if (document.getElementById('statUsers')) {
            document.getElementById('statUsers').textContent = this.stats.users.toLocaleString();
        }
        if (document.getElementById('statCommands')) {
            document.getElementById('statCommands').textContent = this.stats.commands.toLocaleString();
        }
        if (document.getElementById('statUptime')) {
            document.getElementById('statUptime').textContent = this.stats.uptime;
        }

        // Update hero stats
        if (document.getElementById('liveServers')) {
            document.getElementById('liveServers').textContent = this.stats.servers.toLocaleString() + '+';
        }
        if (document.getElementById('liveUsers')) {
            document.getElementById('liveUsers').textContent = Math.floor(this.stats.users / 1000).toLocaleString() + 'K+';
        }
        if (document.getElementById('liveUptime')) {
            document.getElementById('liveUptime').textContent = this.stats.uptime;
        }

        // Update performance stats if elements exist
        if (document.getElementById('statPing')) {
            document.getElementById('statPing').textContent = this.stats.ping + 'ms';
        }
        if (document.getElementById('statMemory')) {
            document.getElementById('statMemory').textContent = this.stats.memory + 'MB';
        }
        if (document.getElementById('statCPU')) {
            document.getElementById('statCPU').textContent = this.stats.cpu + '%';
        }
    }

    startLiveUpdates() {
        this.isLive = true;
        
        // Update stats every 30 seconds
        setInterval(async () => {
            if (this.isLive) {
                await this.loadStats();
            }
        }, 30000);

        // Simulate real-time command count updates
        setInterval(() => {
            if (this.isLive) {
                this.stats.commands += Math.floor(Math.random() * 5) + 1;
                this.updateDisplay();
            }
        }, 5000);
    }

    stopLiveUpdates() {
        this.isLive = false;
    }

    // Method to manually refresh stats
    async refresh() {
        await this.loadStats();
    }

    // Get current stats (for other components)
    getStats() {
        return { ...this.stats };
    }

    // Simulate bot status changes
    simulateStatusChange(status) {
        const indicator = document.getElementById('statusIndicator');
        if (indicator) {
            indicator.className = `status-indicator ${status}`;
        }
        
        const botStatus = document.querySelector('.bot-status .status');
        if (botStatus) {
            botStatus.className = `status ${status}`;
        }
    }
}

// Create global instance
const statsManager = new StatsManager();

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = StatsManager;
}