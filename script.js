/**
 * @Author: Your name
 * @Date:   2025-10-26 03:11:44
 * @Last Modified by:   Your name
 * @Last Modified time: 2025-10-26 03:34:20
 */

// Main Application
class LeiLaBotWebsite {
    constructor() {
        this.commands = [];
        this.stats = {
            servers: 0,
            users: 0,
            commands: 0,
            uptime: '0'
        };
        this.currentCategory = 'all';
        this.searchTerm = '';
        this.currentServer = null;
        this.serverSettings = {};
        
        this.init();
    }

    async init() {
        // Initialize components
        this.initLoading();
        this.initNavigation();
        this.initAnimations();
        await this.loadCommands();
        this.initCommandSearch();
        await this.initStats();
        await this.initAuth();
        this.initDashboard();
        this.initModals();
        this.initTypewriter();
        
        // Start live updates
        this.startLiveUpdates();
    }

    // Loading Screen
    initLoading() {
        const loading = document.getElementById('loading');
        const progress = document.querySelector('.loading-progress');
        
        let width = 0;
        const interval = setInterval(() => {
            width += Math.random() * 15;
            if (width >= 100) {
                width = 100;
                clearInterval(interval);
                
                setTimeout(() => {
                    loading.classList.add('hidden');
                    setTimeout(() => {
                        loading.style.display = 'none';
                    }, 500);
                }, 300);
            }
            progress.style.width = width + '%';
        }, 100);
    }

    // Navigation
    initNavigation() {
        const navbar = document.getElementById('navbar');
        const navToggle = document.getElementById('navToggle');
        const navMenu = document.getElementById('navMenu');

        // Navbar scroll effect
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        });

        // Mobile menu toggle
        navToggle.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            navToggle.classList.toggle('active');
        });

        // Close mobile menu when clicking on a link
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                navMenu.classList.remove('active');
                navToggle.classList.remove('active');
            });
        });

        // Smooth scrolling for anchor links
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });
    }

    // Modals
    initModals() {
        const loginModal = document.getElementById('loginModal');
        const userModal = document.getElementById('userModal');
        const loginModalClose = document.getElementById('loginModalClose');
        const userModalClose = document.getElementById('userModalClose');

        // Close modals
        [loginModalClose, userModalClose].forEach(btn => {
            btn.addEventListener('click', () => {
                this.closeModals();
            });
        });

        // Close modal when clicking outside
        [loginModal, userModal].forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeModals();
                }
            });
        });

        // Close with Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeModals();
            }
        });
    }

    closeModals() {
        document.querySelectorAll('.modal').forEach(modal => {
            modal.classList.remove('active');
        });
    }

    // Initialize Stats
    async initStats() {
        if (typeof statsManager !== 'undefined') {
            await statsManager.initialize();
        } else {
            await this.loadStats();
        }
    }

    // Initialize Auth
    async initAuth() {
        if (typeof authManager !== 'undefined') {
            await authManager.initialize();
        }
    }

    // Animations
    initAnimations() {
        AOS.init({
            duration: 1000,
            once: true,
            offset: 100
        });
    }

    // Typewriter Effect
    initTypewriter() {
        const elements = document.querySelectorAll('.typewriter');
        elements.forEach(element => {
            const text = element.textContent;
            element.textContent = '';
            
            let i = 0;
            const typeWriter = () => {
                if (i < text.length) {
                    element.textContent += text.charAt(i);
                    i++;
                    setTimeout(typeWriter, 100);
                }
            };
            typeWriter();
        });
    }

    // Load Commands from JSON
    async loadCommands() {
        try {
            this.commands = await this.fetchCommands();
            this.renderCommands();
        } catch (error) {
            console.error('Error loading commands:', error);
            this.commands = this.getDefaultCommands();
            this.renderCommands();
        }
    }

    async fetchCommands() {
        try {
            const response = await fetch('commands.json');
            const data = await response.json();
            return data.commands;
        } catch (error) {
            console.error('Failed to load commands.json:', error);
            return this.getDefaultCommands();
        }
    }

    getDefaultCommands() {
        return [
            {
                name: 'play',
                category: 'music',
                description: 'Phát nhạc từ YouTube hoặc tìm kiếm theo tên bài hát',
                usage: '$play [tên bài hát/URL]'
            },
            {
                name: 'stop',
                category: 'music',
                description: 'Dừng phát nhạc và xóa hàng chờ',
                usage: '$stop'
            },
            {
                name: 'skip',
                category: 'music',
                description: 'Bỏ qua bài hát hiện tại',
                usage: '$skip'
            },
            {
                name: 'queue',
                category: 'music',
                description: 'Xem danh sách chờ bài hát',
                usage: '$queue'
            },
            {
                name: 'ping',
                category: 'utility',
                description: 'Kiểm tra độ trễ của bot',
                usage: '$ping'
            },
            {
                name: 'help',
                category: 'utility',
                description: 'Hiển thị danh sách lệnh',
                usage: '$help'
            },
            {
                name: 'setprefix',
                category: 'utility',
                description: 'Thay đổi prefix của bot',
                usage: '$setprefix [prefix mới]'
            },
            {
                name: 'clear',
                category: 'moderation',
                description: 'Xóa tin nhắn trong kênh',
                usage: '$clear [số lượng]'
            },
            {
                name: 'ban',
                category: 'moderation',
                description: 'Cấm thành viên khỏi server',
                usage: '$ban [@user] [lý do]'
            },
            {
                name: 'kick',
                category: 'moderation',
                description: 'Đuổi thành viên khỏi server',
                usage: '$kick [@user] [lý do]'
            },
            {
                name: 'setwelcome',
                category: 'utility',
                description: 'Thiết lập kênh chào mừng',
                usage: '$setwelcome [#channel]'
            },
            {
                name: 'setbirthday',
                category: 'utility',
                description: 'Thiết lập ngày sinh nhật',
                usage: '$setbirthday [DD-MM]'
            },
            {
                name: 'poll',
                category: 'fun',
                description: 'Tạo bình chọn',
                usage: '$poll [câu hỏi]'
            },
            {
                name: 'weather',
                category: 'utility',
                description: 'Xem thông tin thời tiết',
                usage: '$weather [thành phố]'
            },
            {
                name: 'translate',
                category: 'utility',
                description: 'Dịch văn bản',
                usage: '$translate [ngôn ngữ] [văn bản]'
            }
        ];
    }

    // Command Search and Filter
    initCommandSearch() {
        const searchInput = document.getElementById('commandSearch');
        const clearButton = document.getElementById('clearSearch');
        const filterButtons = document.querySelectorAll('.filter-btn');

        // Search functionality
        searchInput.addEventListener('input', (e) => {
            this.searchTerm = e.target.value.toLowerCase();
            this.renderCommands();
        });

        // Clear search
        clearButton.addEventListener('click', () => {
            searchInput.value = '';
            this.searchTerm = '';
            this.renderCommands();
        });

        // Filter by category
        filterButtons.forEach(button => {
            button.addEventListener('click', () => {
                filterButtons.forEach(btn => btn.classList.remove('active'));
                button.classList.add('active');
                
                this.currentCategory = button.dataset.category;
                this.renderCommands();
            });
        });
    }

    // Render Commands
    renderCommands() {
        const commandsList = document.getElementById('commandsList');
        const noResults = document.getElementById('noResults');

        const filteredCommands = this.commands.filter(command => {
            const matchesSearch = command.name.toLowerCase().includes(this.searchTerm) ||
                                command.description.toLowerCase().includes(this.searchTerm);
            const matchesCategory = this.currentCategory === 'all' || 
                                  command.category === this.currentCategory;
            return matchesSearch && matchesCategory;
        });

        if (filteredCommands.length === 0) {
            commandsList.style.display = 'none';
            noResults.style.display = 'block';
            return;
        }

        commandsList.style.display = 'grid';
        noResults.style.display = 'none';

        commandsList.innerHTML = filteredCommands.map(command => `
            <div class="command-item" data-aos="fade-up">
                <div class="command-header">
                    <span class="command-name">${command.name}</span>
                    <span class="command-category">${command.category}</span>
                </div>
                <p class="command-desc">${command.description}</p>
                <div class="command-usage">
                    <code>${command.usage}</code>
                </div>
            </div>
        `).join('');
    }

    // Load Statistics
    async loadStats() {
        try {
            const response = await this.fetchStats();
            this.stats = response;
            this.updateStatsDisplay();
        } catch (error) {
            console.error('Error loading stats:', error);
            this.stats = {
                servers: 127,
                users: 12543,
                commands: 89234,
                uptime: '99.8%'
            };
            this.updateStatsDisplay();
        }
    }

    async fetchStats() {
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    servers: 127 + Math.floor(Math.random() * 10),
                    users: 12543 + Math.floor(Math.random() * 100),
                    commands: 89234 + Math.floor(Math.random() * 500),
                    uptime: '99.8%'
                });
            }, 1000);
        });
    }

    // Update Stats Display
    updateStatsDisplay() {
        document.getElementById('statServers').textContent = this.stats.servers.toLocaleString();
        document.getElementById('statUsers').textContent = this.stats.users.toLocaleString();
        document.getElementById('statCommands').textContent = this.stats.commands.toLocaleString();
        document.getElementById('statUptime').textContent = this.stats.uptime;

        // Update hero stats
        document.getElementById('liveServers').textContent = this.stats.servers.toLocaleString() + '+';
        document.getElementById('liveUsers').textContent = Math.floor(this.stats.users / 1000).toLocaleString() + 'K+';
    }

    // Live Stats Updates
    initLiveStats() {
        setInterval(() => {
            this.stats.commands += Math.floor(Math.random() * 10);
            this.updateStatsDisplay();
        }, 5000);
    }

    // Dashboard
    initDashboard() {
        const tabButtons = document.querySelectorAll('.tab-btn');
        
        tabButtons.forEach(button => {
            button.addEventListener('click', () => {
                const tabId = button.dataset.tab;
                
                tabButtons.forEach(btn => btn.classList.remove('active'));
                button.classList.add('active');
                
                document.querySelectorAll('.tab-content').forEach(content => {
                    content.classList.remove('active');
                });
                
                const tabElement = document.getElementById(tabId + 'Tab');
                if (tabElement) {
                    tabElement.classList.add('active');
                }
            });
        });

        // Server selection
        const serverSelect = document.getElementById('serverSelect');
        if (serverSelect) {
            serverSelect.addEventListener('change', (e) => {
                if (e.target.value && authManager.isUserAuthenticated()) {
                    const selectedGuild = authManager.getGuilds().find(guild => guild.id === e.target.value);
                    if (selectedGuild) {
                        this.selectServer(selectedGuild);
                    }
                }
            });
        }

        // Initialize dashboard content
        this.renderDashboardContent();
    }

    selectServer(server) {
        this.currentServer = server;
        this.updateServerSettings();
        this.renderDashboardContent();
    }

    updateServerSettings() {
        if (!this.currentServer) return;

        // Load server settings (simulated)
        this.serverSettings = {
            prefix: '$',
            music: {
                volume: 100,
                defaultPlatform: 'youtube',
                maxQueueSize: 50
            },
            automation: {
                welcomeEnabled: true,
                goodbyeEnabled: false,
                birthdayEnabled: true,
                scheduleEnabled: false
            },
            moderation: {
                logEnabled: true,
                autoMod: false,
                warnSystem: true
            }
        };
    }

    renderDashboardContent() {
        const generalTab = document.getElementById('generalTab');
        const musicTab = document.getElementById('musicTab');
        const automationTab = document.getElementById('automationTab');
        const settingsTab = document.getElementById('settingsTab');

        if (generalTab) {
            if (this.currentServer) {
                generalTab.innerHTML = this.renderGeneralTab();
            } else {
                generalTab.innerHTML = this.renderDefaultGeneralTab();
            }
        }

        if (musicTab) {
            musicTab.innerHTML = this.renderMusicTab();
        }

        if (automationTab) {
            automationTab.innerHTML = this.renderAutomationTab();
        }

        if (settingsTab) {
            settingsTab.innerHTML = this.renderSettingsTab();
        }
    }

    renderDefaultGeneralTab() {
        return `
            <div class="server-info">
                <div class="info-item">
                    <label>Thành viên:</label>
                    <span>---</span>
                </div>
                <div class="info-item">
                    <label>Kênh:</label>
                    <span>---</span>
                </div>
                <div class="info-item">
                    <label>Role:</label>
                    <span>---</span>
                </div>
            </div>
            <div class="dashboard-actions">
                <button class="action-btn" disabled>
                    <i class="fas fa-sign-in-alt"></i>
                    Đăng nhập để sử dụng
                </button>
            </div>
        `;
    }

    renderGeneralTab() {
        return `
            <div class="server-info">
                <div class="info-item">
                    <label>Tên server:</label>
                    <span>${this.currentServer.name}</span>
                </div>
                <div class="info-item">
                    <label>Thành viên:</label>
                    <span>${this.currentServer.approximate_member_count || '---'}</span>
                </div>
                <div class="info-item">
                    <label>Online:</label>
                    <span>${this.currentServer.approximate_presence_count || '---'}</span>
                </div>
                <div class="info-item">
                    <label>Prefix:</label>
                    <span>${this.serverSettings.prefix}</span>
                </div>
            </div>
            <div class="settings-grid">
                <div class="setting-card">
                    <div class="setting-header">
                        <div class="setting-icon">
                            <i class="fas fa-cog"></i>
                        </div>
                        <h4 class="setting-title">Cài đặt chung</h4>
                    </div>
                    <p class="setting-description">Quản lý cài đặt cơ bản của bot</p>
                    <div class="setting-controls">
                        <button class="setting-toggle active">Prefix</button>
                        <button class="setting-toggle">Ngôn ngữ</button>
                        <button class="setting-toggle">Logs</button>
                    </div>
                </div>
                
                <div class="setting-card">
                    <div class="setting-header">
                        <div class="setting-icon">
                            <i class="fas fa-shield-alt"></i>
                        </div>
                        <h4 class="setting-title">Bảo mật</h4>
                    </div>
                    <p class="setting-description">Cài đặt bảo mật và moderation</p>
                    <div class="setting-controls">
                        <button class="setting-toggle ${this.serverSettings.moderation.autoMod ? 'active' : ''}">Auto Mod</button>
                        <button class="setting-toggle ${this.serverSettings.moderation.warnSystem ? 'active' : ''}">Cảnh cáo</button>
                        <button class="setting-toggle ${this.serverSettings.moderation.logEnabled ? 'active' : ''}">Logging</button>
                    </div>
                </div>
            </div>
        `;
    }

    renderMusicTab() {
        return `
            <div class="settings-grid">
                <div class="setting-card">
                    <div class="setting-header">
                        <div class="setting-icon">
                            <i class="fas fa-volume-up"></i>
                        </div>
                        <h4 class="setting-title">Âm lượng</h4>
                    </div>
                    <p class="setting-description">Điều chỉnh âm lượng mặc định</p>
                    <div class="music-settings">
                        <div class="volume-control">
                            <input type="range" class="volume-slider" min="0" max="200" 
                                   value="${this.serverSettings?.music?.volume || 100}">
                            <span class="volume-value">${this.serverSettings?.music?.volume || 100}%</span>
                        </div>
                    </div>
                </div>
                
                <div class="setting-card">
                    <div class="setting-header">
                        <div class="setting-icon">
                            <i class="fas fa-play-circle"></i>
                        </div>
                        <h4 class="setting-title">Nền tảng</h4>
                    </div>
                    <p class="setting-description">Chọn nền tảng phát nhạc mặc định</p>
                    <div class="setting-controls">
                        <button class="setting-toggle ${this.serverSettings?.music?.defaultPlatform === 'youtube' ? 'active' : ''}">YouTube</button>
                        <button class="setting-toggle ${this.serverSettings?.music?.defaultPlatform === 'spotify' ? 'active' : ''}">Spotify</button>
                        <button class="setting-toggle">SoundCloud</button>
                    </div>
                </div>

                <div class="setting-card">
                    <div class="setting-header">
                        <div class="setting-icon">
                            <i class="fas fa-list"></i>
                        </div>
                        <h4 class="setting-title">Hàng chờ</h4>
                    </div>
                    <p class="setting-description">Cài đặt hệ thống hàng chờ</p>
                    <div class="setting-controls">
                        <button class="setting-toggle">Giới hạn: ${this.serverSettings?.music?.maxQueueSize || 50}</button>
                        <button class="setting-toggle active">Loop</button>
                        <button class="setting-toggle">Autoplay</button>
                    </div>
                </div>
            </div>
        `;
    }

    renderAutomationTab() {
        return `
            <div class="automation-grid">
                <div class="automation-item ${this.serverSettings?.automation?.welcomeEnabled ? 'enabled' : ''}">
                    <div class="automation-header">
                        <i class="fas fa-door-open automation-icon"></i>
                        <h4 class="automation-title">Chào mừng</h4>
                    </div>
                    <p class="automation-description">Gửi tin nhắn khi có thành viên mới</p>
                    <button class="automation-toggle ${this.serverSettings?.automation?.welcomeEnabled ? 'enabled' : ''}">
                        ${this.serverSettings?.automation?.welcomeEnabled ? 'Đã bật' : 'Tắt'}
                    </button>
                </div>
                
                <div class="automation-item ${this.serverSettings?.automation?.goodbyeEnabled ? 'enabled' : ''}">
                    <div class="automation-header">
                        <i class="fas fa-door-closed automation-icon"></i>
                        <h4 class="automation-title">Tạm biệt</h4>
                    </div>
                    <p class="automation-description">Gửi tin nhắn khi thành viên rời đi</p>
                    <button class="automation-toggle ${this.serverSettings?.automation?.goodbyeEnabled ? 'enabled' : ''}">
                        ${this.serverSettings?.automation?.goodbyeEnabled ? 'Đã bật' : 'Tắt'}
                    </button>
                </div>
                
                <div class="automation-item ${this.serverSettings?.automation?.birthdayEnabled ? 'enabled' : ''}">
                    <div class="automation-header">
                        <i class="fas fa-birthday-cake automation-icon"></i>
                        <h4 class="automation-title">Sinh nhật</h4>
                    </div>
                    <p class="automation-description">Thông báo sinh nhật thành viên</p>
                    <button class="automation-toggle ${this.serverSettings?.automation?.birthdayEnabled ? 'enabled' : ''}">
                        ${this.serverSettings?.automation?.birthdayEnabled ? 'Đã bật' : 'Tắt'}
                    </button>
                </div>
                
                <div class="automation-item ${this.serverSettings?.automation?.scheduleEnabled ? 'enabled' : ''}">
                    <div class="automation-header">
                        <i class="fas fa-clock automation-icon"></i>
                        <h4 class="automation-title">Lịch trình</h4>
                    </div>
                    <p class="automation-description">Tin nhắn tự động theo lịch</p>
                    <button class="automation-toggle ${this.serverSettings?.automation?.scheduleEnabled ? 'enabled' : ''}">
                        ${this.serverSettings?.automation?.scheduleEnabled ? 'Đã bật' : 'Tắt'}
                    </button>
                </div>
            </div>
        `;
    }

    renderSettingsTab() {
        return `
            <div class="settings-grid">
                <div class="setting-card">
                    <div class="setting-header">
                        <div class="setting-icon">
                            <i class="fas fa-bell"></i>
                        </div>
                        <h4 class="setting-title">Thông báo</h4>
                    </div>
                    <p class="setting-description">Cài đặt hệ thống thông báo</p>
                    <div class="setting-controls">
                        <button class="setting-toggle active">Tin nhắn</button>
                        <button class="setting-toggle">DM</button>
                        <button class="setting-toggle">Mention</button>
                    </div>
                </div>

                <div class="setting-card">
                    <div class="setting-header">
                        <div class="setting-icon">
                            <i class="fas fa-palette"></i>
                        </div>
                        <h4 class="setting-title">Giao diện</h4>
                    </div>
                    <p class="setting-description">Tùy chỉnh giao diện bot</p>
                    <div class="setting-controls">
                        <button class="setting-toggle">Embed</button>
                        <button class="setting-toggle active">Màu sắc</button>
                        <button class="setting-toggle">Ảnh</button>
                    </div>
                </div>

                <div class="setting-card">
                    <div class="setting-header">
                        <div class="setting-icon">
                            <i class="fas fa-language"></i>
                        </div>
                        <h4 class="setting-title">Ngôn ngữ</h4>
                    </div>
                    <p class="setting-description">Ngôn ngữ hiển thị của bot</p>
                    <div class="setting-controls">
                        <button class="setting-toggle active">Tiếng Việt</button>
                        <button class="setting-toggle">English</button>
                    </div>
                </div>

                <div class="setting-card">
                    <div class="setting-header">
                        <div class="setting-icon">
                            <i class="fas fa-database"></i>
                        </div>
                        <h4 class="setting-title">Dữ liệu</h4>
                    </div>
                    <p class="setting-description">Quản lý dữ liệu server</p>
                    <div class="setting-controls">
                        <button class="setting-toggle">Xuất dữ liệu</button>
                        <button class="setting-toggle">Xóa dữ liệu</button>
                        <button class="setting-toggle">Backup</button>
                    </div>
                </div>
            </div>
        `;
    }

    // Start Live Updates
    startLiveUpdates() {
        this.updateActivityFeed();
        
        setInterval(() => {
            this.updateActivityFeed();
        }, 10000);
    }

    // Update Activity Feed
    updateActivityFeed() {
        const activities = [
            { text: 'Người dùng mới đã thêm bot vào server', time: '2 phút trước' },
            { text: 'Bài hát mới được thêm vào hàng chờ', time: '5 phút trước' },
            { text: 'Tin nhắn chào mừng tự động được gửi', time: '8 phút trước' },
            { text: 'Lệnh âm nhạc được sử dụng', time: '12 phút trước' },
            { text: 'Thành viên mới tham gia server', time: '15 phút trước' }
        ];

        const activityList = document.getElementById('activityList');
        if (activityList) {
            // Shuffle and take 3 activities
            const shuffled = [...activities].sort(() => 0.5 - Math.random());
            const recentActivities = shuffled.slice(0, 3);
            
            activityList.innerHTML = recentActivities.map(activity => `
                <div class="activity-item">
                    <div class="activity-icon">
                        <i class="fas fa-bell"></i>
                    </div>
                    <div class="activity-content">
                        <div class="activity-text">${activity.text}</div>
                        <div class="activity-time">${activity.time}</div>
                    </div>
                </div>
            `).join('');
        }
    }
}

// Initialize the website when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new LeiLaBotWebsite();
});

// Make managers globally available for debugging
window.statsManager = typeof statsManager !== 'undefined' ? statsManager : null;
window.authManager = typeof authManager !== 'undefined' ? authManager : null;