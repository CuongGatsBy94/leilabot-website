/**
 * @Author: Your name
 * @Date:   2025-10-26 03:27:07
 * @Last Modified by:   Your name
 * @Last Modified time: 2025-10-26 03:31:35
 */
/**
 * Authentication Manager - Xử lý đăng nhập Discord OAuth2
 */
class AuthManager {
    constructor() {
        this.user = null;
        this.token = null;
        this.guilds = [];
        this.currentGuild = null;
        this.isAuthenticated = false;
        
        this.CLIENT_ID = '1421716299947708436';
        this.REDIRECT_URI = `${window.location.origin}/auth/callback`;
        this.SCOPES = ['identify', 'guilds', 'bot'];
    }

    async initialize() {
        await this.checkExistingAuth();
        this.setupEventListeners();
    }

    async checkExistingAuth() {
        try {
            const savedToken = localStorage.getItem('leilabot_token');
            const savedUser = localStorage.getItem('leilabot_user');
            
            if (savedToken && savedUser) {
                this.token = savedToken;
                this.user = JSON.parse(savedUser);
                this.isAuthenticated = true;
                
                // Verify token is still valid
                const isValid = await this.verifyToken();
                if (isValid) {
                    await this.loadUserGuilds();
                    this.updateUI();
                    return true;
                } else {
                    this.logout();
                }
            }
        } catch (error) {
            console.error('Auth check failed:', error);
            this.logout();
        }
        return false;
    }

    setupEventListeners() {
        // Login buttons
        document.addEventListener('click', (e) => {
            if (e.target.matches('[data-action="login"]') || 
                e.target.closest('[data-action="login"]')) {
                this.initiateLogin();
            }
            
            if (e.target.matches('[data-action="logout"]') || 
                e.target.closest('[data-action="logout"]')) {
                this.logout();
            }
            
            if (e.target.matches('[data-action="profile"]') || 
                e.target.closest('[data-action="profile"]')) {
                this.showUserProfile();
            }
        });

        // Server selection
        document.addEventListener('change', (e) => {
            if (e.target.matches('#serverSelect')) {
                this.selectGuild(e.target.value);
            }
        });
    }

    initiateLogin() {
        // For demo purposes, we'll simulate login
        // In production, this would redirect to Discord OAuth2
        this.simulateLogin();
        
        // Production OAuth2 URL would be:
        // const authUrl = `https://discord.com/oauth2/authorize?client_id=${this.CLIENT_ID}&redirect_uri=${encodeURIComponent(this.REDIRECT_URI)}&response_type=code&scope=${this.SCOPES.join('%20')}`;
        // window.location.href = authUrl;
    }

    simulateLogin() {
        // Simulate successful login
        this.user = {
            id: '123456789012345678',
            username: 'DemoUser',
            discriminator: '1234',
            avatar: 'https://cdn.discordapp.com/embed/avatars/0.png',
            global_name: 'Demo User'
        };
        
        this.token = 'demo_token_' + Date.now();
        this.isAuthenticated = true;
        
        // Save to localStorage
        localStorage.setItem('leilabot_token', this.token);
        localStorage.setItem('leilabot_user', JSON.stringify(this.user));
        
        // Load guilds and update UI
        this.loadUserGuilds().then(() => {
            this.updateUI();
            this.closeModals();
            
            // Show success message
            this.showNotification('Đăng nhập thành công!', 'success');
        });
    }

    async loadUserGuilds() {
        try {
            // Simulate API call to get user's guilds
            this.guilds = await this.fetchUserGuilds();
            this.updateGuildSelect();
        } catch (error) {
            console.error('Failed to load guilds:', error);
            this.guilds = [];
        }
    }

    async fetchUserGuilds() {
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve([
                    {
                        id: '1',
                        name: 'LeiLaBOT Support',
                        icon: null,
                        owner: true,
                        permissions: '2147483647',
                        features: [],
                        approximate_member_count: 150,
                        approximate_presence_count: 45,
                        hasBot: true,
                        botPermissions: '2147483647'
                    },
                    {
                        id: '2',
                        name: 'Gaming Community',
                        icon: null,
                        owner: false,
                        permissions: '268435456',
                        features: [],
                        approximate_member_count: 80,
                        approximate_presence_count: 25,
                        hasBot: true,
                        botPermissions: '268435456'
                    },
                    {
                        id: '3',
                        name: 'Music Lovers',
                        icon: null,
                        owner: false,
                        permissions: '268435456',
                        features: [],
                        approximate_member_count: 45,
                        approximate_presence_count: 12,
                        hasBot: false,
                        botPermissions: '0'
                    },
                    {
                        id: '4',
                        name: 'Development Hub',
                        icon: null,
                        owner: true,
                        permissions: '2147483647',
                        features: [],
                        approximate_member_count: 30,
                        approximate_presence_count: 8,
                        hasBot: true,
                        botPermissions: '2147483647'
                    }
                ]);
            }, 1000);
        });
    }

    async verifyToken() {
        // Simulate token verification
        return new Promise((resolve) => {
            setTimeout(() => resolve(true), 100);
        });
    }

    selectGuild(guildId) {
        this.currentGuild = this.guilds.find(guild => guild.id === guildId) || null;
        
        if (this.currentGuild) {
            this.updateGuildUI();
            this.showNotification(`Đã chọn server: ${this.currentGuild.name}`, 'info');
        }
    }

    updateUI() {
        this.updateUserInfo();
        this.updateAuthButtons();
        this.updateDashboard();
    }

    updateUserInfo() {
        const userWelcome = document.querySelector('.user-welcome');
        const userModal = document.getElementById('userModal');
        
        if (this.user && userWelcome) {
            userWelcome.innerHTML = `
                <img src="${this.user.avatar || 'https://cdn.discordapp.com/embed/avatars/0.png'}" 
                     alt="Avatar" class="user-welcome-avatar">
                <div class="user-welcome-text">
                    <h4>Xin chào, ${this.user.global_name || this.user.username}!</h4>
                    <p>Quản lý server của bạn với LeiLaBOT</p>
                </div>
            `;
        }

        if (this.user && userModal) {
            const userAvatar = userModal.querySelector('#userAvatar');
            const userName = userModal.querySelector('#userName');
            const userDiscriminator = userModal.querySelector('#userDiscriminator');
            const serversList = userModal.querySelector('#serversList');

            if (userAvatar) userAvatar.src = this.user.avatar || 'https://cdn.discordapp.com/embed/avatars/0.png';
            if (userName) userName.textContent = this.user.global_name || this.user.username;
            if (userDiscriminator) userDiscriminator.textContent = `#${this.user.discriminator}`;
            
            if (serversList) {
                serversList.innerHTML = this.guilds.map(guild => `
                    <div class="server-item ${guild.id === this.currentGuild?.id ? 'active' : ''}" 
                         data-guild-id="${guild.id}">
                        <div class="server-icon">
                            ${guild.icon ? 
                                `<img src="https://cdn.discordapp.com/icons/${guild.id}/${guild.icon}.png" alt="${guild.name}">` : 
                                guild.name.charAt(0).toUpperCase()}
                        </div>
                        <div class="server-info">
                            <div class="server-name">${guild.name}</div>
                            <div class="server-members">${guild.approximate_member_count} thành viên</div>
                        </div>
                        <div class="server-bot-status ${guild.hasBot ? 'online' : 'offline'}">
                            ${guild.hasBot ? 'Bot có mặt' : 'Thêm bot'}
                        </div>
                    </div>
                `).join('');

                // Add click events to server items
                serversList.querySelectorAll('.server-item').forEach(item => {
                    item.addEventListener('click', () => {
                        const guildId = item.dataset.guildId;
                        this.selectGuild(guildId);
                    });
                });
            }
        }
    }

    updateAuthButtons() {
        const loginButtons = document.querySelectorAll('[data-action="login"]');
        const logoutButtons = document.querySelectorAll('[data-action="logout"]');
        const profileButtons = document.querySelectorAll('[data-action="profile"]');

        if (this.isAuthenticated) {
            loginButtons.forEach(btn => btn.style.display = 'none');
            logoutButtons.forEach(btn => btn.style.display = 'flex');
            profileButtons.forEach(btn => btn.style.display = 'flex');
        } else {
            loginButtons.forEach(btn => btn.style.display = 'flex');
            logoutButtons.forEach(btn => btn.style.display = 'none');
            profileButtons.forEach(btn => btn.style.display = 'none');
        }
    }

    updateDashboard() {
        const actionButtons = document.querySelectorAll('.action-btn');
        const serverSelect = document.getElementById('serverSelect');
        
        if (this.isAuthenticated) {
            actionButtons.forEach(btn => {
                btn.disabled = false;
                btn.innerHTML = '<i class="fas fa-cog"></i>Quản lý cài đặt';
            });
        } else {
            actionButtons.forEach(btn => {
                btn.disabled = true;
                btn.innerHTML = '<i class="fas fa-sign-in-alt"></i>Đăng nhập để sử dụng';
            });
        }

        if (serverSelect) {
            serverSelect.innerHTML = '<option value="">Chọn server...</option>';
            if (this.isAuthenticated) {
                this.guilds.forEach(guild => {
                    if (guild.hasBot) {
                        const option = document.createElement('option');
                        option.value = guild.id;
                        option.textContent = guild.name;
                        if (guild.id === this.currentGuild?.id) {
                            option.selected = true;
                        }
                        serverSelect.appendChild(option);
                    }
                });
            }
        }
    }

    updateGuildSelect() {
        const serverSelect = document.getElementById('serverSelect');
        if (serverSelect) {
            serverSelect.innerHTML = '<option value="">Chọn server...</option>';
            this.guilds.forEach(guild => {
                if (guild.hasBot) {
                    const option = document.createElement('option');
                    option.value = guild.id;
                    option.textContent = guild.name;
                    serverSelect.appendChild(option);
                }
            });
        }
    }

    updateGuildUI() {
        // Update guild-specific UI elements
        const guildNameElements = document.querySelectorAll('.current-guild-name');
        guildNameElements.forEach(el => {
            if (this.currentGuild) {
                el.textContent = this.currentGuild.name;
            }
        });
    }

    showUserProfile() {
        const userModal = document.getElementById('userModal');
        if (userModal) {
            this.updateUserInfo();
            userModal.classList.add('active');
        }
    }

    closeModals() {
        document.querySelectorAll('.modal').forEach(modal => {
            modal.classList.remove('active');
        });
    }

    logout() {
        this.user = null;
        this.token = null;
        this.guilds = [];
        this.currentGuild = null;
        this.isAuthenticated = false;
        
        localStorage.removeItem('leilabot_token');
        localStorage.removeItem('leilabot_user');
        
        this.updateUI();
        this.closeModals();
        
        this.showNotification('Đã đăng xuất thành công', 'info');
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${this.getNotificationIcon(type)}"></i>
                <span>${message}</span>
            </div>
            <button class="notification-close">&times;</button>
        `;

        // Add styles if not already added
        if (!document.querySelector('#notification-styles')) {
            const styles = document.createElement('style');
            styles.id = 'notification-styles';
            styles.textContent = `
                .notification {
                    position: fixed;
                    top: 20px;
                    right: 20px;
                    background: var(--darker);
                    border: 1px solid rgba(255,255,255,0.1);
                    border-left: 4px solid var(--primary);
                    border-radius: var(--border-radius);
                    padding: 1rem 1.5rem;
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                    box-shadow: var(--shadow-lg);
                    z-index: 10000;
                    animation: slideInRight 0.3s ease;
                    max-width: 400px;
                }
                .notification-success { border-left-color: var(--success); }
                .notification-error { border-left-color: var(--error); }
                .notification-warning { border-left-color: var(--warning); }
                .notification-info { border-left-color: var(--primary); }
                .notification-content {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    flex: 1;
                }
                .notification-close {
                    background: none;
                    border: none;
                    color: var(--gray);
                    cursor: pointer;
                    font-size: 1.2rem;
                }
                @keyframes slideInRight {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
            `;
            document.head.appendChild(styles);
        }

        document.body.appendChild(notification);

        // Auto remove after 5 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.style.animation = 'slideOutRight 0.3s ease';
                setTimeout(() => notification.remove(), 300);
            }
        }, 5000);

        // Close button
        notification.querySelector('.notification-close').addEventListener('click', () => {
            notification.remove();
        });
    }

    getNotificationIcon(type) {
        const icons = {
            success: 'check-circle',
            error: 'exclamation-circle',
            warning: 'exclamation-triangle',
            info: 'info-circle'
        };
        return icons[type] || 'info-circle';
    }

    // Getters for other components
    getUser() {
        return this.user;
    }

    getGuilds() {
        return this.guilds;
    }

    getCurrentGuild() {
        return this.currentGuild;
    }

    isUserAuthenticated() {
        return this.isAuthenticated;
    }
}

// Create global instance
const authManager = new AuthManager();

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AuthManager;
}