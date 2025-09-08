// Main Application Logic for SSBU Project Dashboard

class ProjectDashboard {
    constructor() {
        this.data = null;
        this.stats = null;
        this.refreshInterval = null;
        this.isLoading = false;
        
        this.init();
    }

    // Initialize the dashboard
    async init() {
        try {
            // Request notification permission
            await notificationManager.requestNotificationPermission();
            
            // Load initial data
            await this.loadData();
            
            // Setup auto-refresh
            this.setupAutoRefresh();
            
            // Setup event listeners
            this.setupEventListeners();
            
            console.log('Dashboard initialized successfully');
            
        } catch (error) {
            console.error('Failed to initialize dashboard:', error);
            this.showError('Failed to load dashboard. Please check your configuration.');
        }
    }

    // Load data from Google Sheets
    async loadData() {
        if (this.isLoading) return;
        
        try {
            this.isLoading = true;
            this.showLoading(true);
            
            console.log('Loading project data...');
            
            // Fetch data from Google Sheets
            this.data = await sheetsAPI.fetchAllProjectData();
            
            // Generate statistics
            const allProjects = this.getAllProjects();
            this.stats = sheetsAPI.generateStats(allProjects);
            
            // Update UI
            this.updateDashboard();
            
            // Check for changes and send notifications
            await notificationManager.checkForChanges(this.data);
            
            console.log('Data loaded successfully:', this.stats);
            
        } catch (error) {
            console.error('Error loading data:', error);
            this.showError(`Error loading data: ${error.message}`);
        } finally {
            this.isLoading = false;
            this.showLoading(false);
        }
    }

    // Get all projects from current data
    getAllProjects() {
        if (!this.data) return [];
        
        const projects = [];
        
        if (this.data.spTeam?.current) projects.push(...this.data.spTeam.current);
        if (this.data.spTeam?.future) projects.push(...this.data.spTeam.future);
        if (this.data.solutionsTeam?.current) projects.push(...this.data.solutionsTeam.current);
        if (this.data.solutionsTeam?.future) projects.push(...this.data.solutionsTeam.future);
        
        return projects;
    }

    // Update the entire dashboard UI
    updateDashboard() {
        if (!this.data || !this.stats) return;
        
        try {
            // Update overview stats
            this.updateOverviewStats();
            
            // Update alerts section
            this.updateAlertsSection();
            
            // Update team tabs
            this.updateTeamTabs();
            
            // Update recent updates
            this.updateRecentUpdates();
            
            // Update last refresh time
            this.updateLastRefreshTime();
            
        } catch (error) {
            console.error('Error updating dashboard:', error);
        }
    }

    // Update overview statistics cards
    updateOverviewStats() {
        document.getElementById('totalProjects').textContent = this.stats.total;
        document.getElementById('onTrackProjects').textContent = this.stats.onTrack;
        document.getElementById('atRiskProjects').textContent = this.stats.atRisk;
        document.getElementById('delayedProjects').textContent = this.stats.delayed;
    }

    // Update alerts section
    updateAlertsSection() {
        const container = document.getElementById('urgentAlerts');
        const allProjects = this.getAllProjects();
        const urgentProjects = sheetsAPI.findUrgentProjects(allProjects);
        
        if (urgentProjects.length === 0) {
            container.innerHTML = '<div class="no-alerts">🎉 No urgent issues - all projects on track!</div>';
            return;
        }
        
        container.innerHTML = urgentProjects.slice(0, 5).map(project => `
            <div class="alert-card ${project.isOverdue ? 'danger' : 'warning'}">
                <h4>${project.name}</h4>
                <p>PIC: ${project.primaryPic} | Status: ${project.status}${project.isOverdue ? ' | Overdue' : ''}</p>
            </div>
        `).join('');
    }

    // Update team tabs content
    updateTeamTabs() {
        // Update S&P team projects
        const spProjects = [
            ...(this.data.spTeam?.current || []),
            ...(this.data.spTeam?.future || [])
        ];
        this.renderProjectsGrid('spProjects', spProjects);
        
        // Update Solutions team projects
        const solutionsProjects = [
            ...(this.data.solutionsTeam?.current || []),
            ...(this.data.solutionsTeam?.future || [])
        ];
        this.renderProjectsGrid('solutionsProjects', solutionsProjects);
        
        // Update executive dashboard
        this.updateExecutiveDashboard();
    }

    // Render projects grid
    renderProjectsGrid(containerId, projects) {
        const container = document.getElementById(containerId);
        
        if (projects.length === 0) {
            container.innerHTML = '<div class="no-projects">No projects found.</div>';
            return;
        }
        
        // Sort by priority and status
        const sortedProjects = projects.sort((a, b) => {
            if (a.priorityWeight !== b.priorityWeight) {
                return b.priorityWeight - a.priorityWeight;
            }
            return a.name.localeCompare(b.name);
        });
        
        container.innerHTML = sortedProjects.map(project => 
            this.createProjectCard(project)
        ).join('');
    }

    // Create individual project card HTML
    createProjectCard(project) {
        const progressPercent = project.progress || 0;
        const dueText = project.endDate ? 
            `Due: ${sheetsAPI.formatDate(project.endDate)}` : 
            'No due date';
            
        return `
            <div class="project-card">
                <div class="project-header">
                    <div class="project-title">${project.name}</div>
                    <span class="project-status ${project.statusClass}">${project.status}</span>
                </div>
                
                <div class="project-pic">
                    <strong>PIC:</strong> ${project.primaryPic}
                    ${project.secondaryPic ? ` | ${project.secondaryPic}` : ''}
                </div>
                
                ${project.description ? `
                    <div class="project-description">${project.description.substring(0, 120)}${project.description.length > 120 ? '...' : ''}</div>
                ` : ''}
                
                <div class="project-progress">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
                        <span style="font-size: 12px; color: #718096;">Progress</span>
                        <span style="font-size: 12px; font-weight: 500; color: #4a5568;">${progressPercent}%</span>
                    </div>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${progressPercent}%"></div>
                    </div>
                </div>
                
                <div class="project-meta">
                    <span class="priority-badge priority-${project.priority?.toLowerCase()}">${project.priority}</span>
                    <span class="due-date ${project.isOverdue ? 'overdue' : ''}">${dueText}</span>
                </div>
                
                ${project.links ? `
                    <div class="project-links">
                        <a href="#" onclick="alert('Link: ${project.links}')" style="font-size: 12px; color: #667eea;">📎 View Links</a>
                    </div>
                ` : ''}
            </div>
        `;
    }

    // Update executive dashboard
    updateExecutiveDashboard() {
        const allProjects = this.getAllProjects();
        
        // P0 Health indicator
        const p0Projects = allProjects.filter(p => p.priority === 'P0');
        const p0Health = this.calculateP0Health(p0Projects);
        document.getElementById('p0Health').innerHTML = `
            <div class="health-indicator">
                <span class="health-score ${p0Health.class}">${p0Health.percentage}%</span>
                <span class="health-label">${p0Health.label}</span>
            </div>
        `;
        
        // Team bandwidth
        document.getElementById('teamBandwidth').innerHTML = `
            <div class="bandwidth-item">
                <span>S&P Team: ${this.stats.byTeam['S&P']} projects</span>
            </div>
            <div class="bandwidth-item">
                <span>Solutions Team: ${this.stats.byTeam['Solutions']} projects</span>
            </div>
        `;
        
        // Recent wins
        const recentWins = notificationManager.getRecentCompletions(this.data, 14);
        document.getElementById('recentWins').innerHTML = recentWins.length > 0 ? 
            recentWins.slice(0, 3).map(project => `
                <div class="win-item">✅ ${project.name} (${project.primaryPic})</div>
            `).join('') : 
            '<div class="no-wins">No recent completions</div>';
    }

    // Calculate P0 project health
    calculateP0Health(p0Projects) {
        if (p0Projects.length === 0) {
            return { percentage: 100, label: 'No P0 Projects', class: 'health-good' };
        }
        
        const healthyP0 = p0Projects.filter(p => 
            ['Ongoing', 'Planning', 'Completed'].includes(p.status)
        ).length;
        
        const percentage = Math.round((healthyP0 / p0Projects.length) * 100);
        
        let healthClass, label;
        if (percentage >= 80) {
            healthClass = 'health-good';
            label = 'Good';
        } else if (percentage >= 60) {
            healthClass = 'health-warning';
            label = 'Attention Needed';
        } else {
            healthClass = 'health-danger';
            label = 'Critical';
        }
        
        return { percentage, label, class: healthClass };
    }

    // Update recent updates timeline
    updateRecentUpdates() {
        const container = document.getElementById('recentUpdates');
        const allProjects = this.getAllProjects();
        const recentUpdates = sheetsAPI.findRecentUpdates(allProjects, 14);
        
        if (recentUpdates.length === 0) {
            container.innerHTML = '<div class="no-updates">No recent updates found.</div>';
            return;
        }
        
        container.innerHTML = recentUpdates.map(project => `
            <div class="update-item">
                <div class="update-icon ${project.status.toLowerCase().replace(' ', '-')}">
                    <i class="fas fa-${this.getUpdateIcon(project.status)}"></i>
                </div>
                <div class="update-content">
                    <div class="update-title">${project.name}</div>
                    <div class="update-description">Status: ${project.status} | PIC: ${project.primaryPic}</div>
                    <div class="update-time">${sheetsAPI.formatDate(project.lastUpdated)}</div>
                </div>
            </div>
        `).join('');
    }

    // Get appropriate icon for update type
    getUpdateIcon(status) {
        const iconMap = {
            'Completed': 'check-circle',
            'At Risk': 'exclamation-triangle',
            'Delayed': 'times-circle',
            'Ongoing': 'play-circle',
            'Planning': 'clock'
        };
        return iconMap[status] || 'info-circle';
    }

    // Update last refresh time
    updateLastRefreshTime() {
        const lastUpdate = sheetsAPI.getLastFetchTime();
        if (lastUpdate) {
            document.getElementById('lastUpdate').textContent = 
                `Last updated: ${lastUpdate.toLocaleTimeString()}`;
        }
    }

    // Setup auto-refresh
    setupAutoRefresh() {
        if (this.refreshInterval) {
            clearInterval(this.refreshInterval);
        }
        
        this.refreshInterval = setInterval(() => {
            console.log('Auto-refreshing data...');
            this.loadData();
        }, CONFIG.AUTO_REFRESH_INTERVAL);
    }

    // Setup event listeners
    setupEventListeners() {
        // Manual refresh button
        window.refreshData = () => {
            this.loadData();
        };
        
        // Tab switching
        window.switchTab = (tabName) => {
            this.switchTab(tabName);
        };
    }

    // Switch between team tabs
    switchTab(tabName) {
        // Update tab buttons
        document.querySelectorAll('.tab').forEach(tab => {
            tab.classList.remove('active');
        });
        document.querySelector(`.tab`).classList.add('active');
        
        // Update tab content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        document.getElementById(`${tabName}-tab`).classList.add('active');
        
        // Update active tab button
        event.target.classList.add('active');
    }

    // Show/hide loading overlay
    showLoading(show) {
        const overlay = document.getElementById('loadingOverlay');
        if (overlay) {
            overlay.style.display = show ? 'flex' : 'none';
        }
    }

    // Show error message
    showError(message) {
        console.error(message);
        
        // You can implement a more sophisticated error display here
        const alertsContainer = document.getElementById('urgentAlerts');
        if (alertsContainer) {
            alertsContainer.innerHTML = `
                <div class="alert-card danger">
                    <h4>⚠️ Error Loading Data</h4>
                    <p>${message}</p>
                </div>
            `;
        }
    }
}

// Initialize dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('Initializing SSBU Project Dashboard...');
    window.dashboard = new ProjectDashboard();
});

// Add some additional CSS for health indicators and other elements
const additionalStyles = `
    <style>
        .no-alerts, .no-projects, .no-updates, .no-wins {
            text-align: center;
            padding: 40px 20px;
            color: #718096;
            font-style: italic;
        }
        
        .health-indicator {
            display: flex;
            align-items: center;
            gap: 12px;
        }
        
        .health-score {
            font-size: 24px;
            font-weight: 600;
            padding: 8px 12px;
            border-radius: 8px;
        }
        
        .health-good { background: #c6f6d5; color: #2f855a; }
        .health-warning { background: #fef5e7; color: #d69e2e; }
        .health-danger { background: #fed7d7; color: #c53030; }
        
        .bandwidth-item, .win-item {
            padding: 8px 0;
            border-bottom: 1px solid #e2e8f0;
        }
        
        .bandwidth-item:last-child, .win-item:last-child {
            border-bottom: none;
        }
        
        .priority-badge {
            font-size: 10px;
            font-weight: 600;
            padding: 4px 8px;
            border-radius: 4px;
            text-transform: uppercase;
        }
        
        .priority-p0 { background: #fed7d7; color: #c53030; }
        .priority-p1 { background: #fef5e7; color: #d69e2e; }
        .priority-p2 { background: #e6fffa; color: #319795; }
        
        .due-date.overdue {
            color: #c53030;
            font-weight: 600;
        }
        
        .project-description {
            font-size: 13px;
            color: #718096;
            margin-bottom: 12px;
            line-height: 1.4;
        }
        
        .project-links {
            margin-top: 8px;
            padding-top: 8px;
            border-top: 1px solid #e2e8f0;
        }
    </style>
`;

document.head.insertAdjacentHTML('beforeend', additionalStyles);
