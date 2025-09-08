// Notifications and Alerting System

class NotificationManager {
    constructor() {
        this.previousData = null;
        this.emailService = null;
        this.initEmailService();
    }

    // Initialize EmailJS service (if configured)
    async initEmailService() {
        try {
            if (typeof emailjs !== 'undefined' && 
                CONFIG.EMAIL_SERVICE.SERVICE_ID !== 'YOUR_EMAILJS_SERVICE_ID') {
                
                emailjs.init(CONFIG.EMAIL_SERVICE.USER_ID);
                this.emailService = emailjs;
                console.log('Email service initialized');
            }
        } catch (error) {
            console.warn('Email service not available:', error);
        }
    }

    // Check for changes and send notifications
    async checkForChanges(currentData) {
        if (!this.previousData) {
            this.previousData = currentData;
            return;
        }

        try {
            // Detect status changes
            const statusChanges = this.detectStatusChanges(currentData);
            
            // Detect new projects
            const newProjects = this.detectNewProjects(currentData);
            
            // Detect overdue projects
            const overdueProjects = this.detectOverdueProjects(currentData);

            // Send notifications
            if (statusChanges.length > 0) {
                await this.notifyStatusChanges(statusChanges);
            }

            if (newProjects.length > 0) {
                await this.notifyNewProjects(newProjects);
            }

            if (overdueProjects.length > 0) {
                await this.notifyOverdueProjects(overdueProjects);
            }

            // Update previous data
            this.previousData = currentData;

        } catch (error) {
            console.error('Error checking for changes:', error);
        }
    }

    // Detect status changes between current and previous data
    detectStatusChanges(currentData) {
        const changes = [];
        const currentProjects = this.getAllProjects(currentData);
        const previousProjects = this.getAllProjects(this.previousData);

        currentProjects.forEach(current => {
            const previous = previousProjects.find(p => p.name === current.name);
            
            if (previous && previous.status !== current.status) {
                changes.push({
                    project: current,
                    oldStatus: previous.status,
                    newStatus: current.status,
                    type: 'status_change'
                });
            }
        });

        return changes;
    }

    // Detect new projects
    detectNewProjects(currentData) {
        const currentProjects = this.getAllProjects(currentData);
        const previousProjects = this.getAllProjects(this.previousData);
        
        return currentProjects.filter(current => {
            return !previousProjects.some(p => p.name === current.name);
        }).map(project => ({
            project,
            type: 'new_project'
        }));
    }

    // Detect projects that became overdue
    detectOverdueProjects(currentData) {
        const currentProjects = this.getAllProjects(currentData);
        const previousProjects = this.getAllProjects(this.previousData);
        
        return currentProjects.filter(current => {
            const previous = previousProjects.find(p => p.name === current.name);
            return current.isOverdue && (!previous || !previous.isOverdue);
        }).map(project => ({
            project,
            type: 'overdue'
        }));
    }

    // Get all projects from data structure
    getAllProjects(data) {
        const projects = [];
        
        if (data.spTeam?.current) projects.push(...data.spTeam.current);
        if (data.spTeam?.future) projects.push(...data.spTeam.future);
        if (data.solutionsTeam?.current) projects.push(...data.solutionsTeam.current);
        if (data.solutionsTeam?.future) projects.push(...data.solutionsTeam.future);
        
        return projects;
    }

    // Send status change notifications
    async notifyStatusChanges(changes) {
        for (const change of changes) {
            const message = this.formatStatusChangeMessage(change);
            
            // Show browser notification
            this.showBrowserNotification('Project Status Update', message);
            
            // Send email if critical
            if (this.isCriticalStatusChange(change)) {
                await this.sendEmail('Status Alert', message, change.project.primaryPic);
            }
            
            // Log to console
            console.log('Status Change:', message);
        }
    }

    // Send new project notifications
    async notifyNewProjects(newProjects) {
        for (const item of newProjects) {
            const message = this.formatNewProjectMessage(item);
            
            this.showBrowserNotification('New Project', message);
            console.log('New Project:', message);
        }
    }

    // Send overdue project notifications
    async notifyOverdueProjects(overdueProjects) {
        for (const item of overdueProjects) {
            const message = this.formatOverdueMessage(item);
            
            this.showBrowserNotification('Overdue Alert', message);
            await this.sendEmail('Overdue Alert', message, item.project.primaryPic);
            console.log('Overdue Alert:', message);
        }
    }

    // Format status change message
    formatStatusChangeMessage(change) {
        return `${change.project.name} status changed from "${change.oldStatus}" to "${change.newStatus}" (PIC: ${change.project.primaryPic})`;
    }

    // Format new project message
    formatNewProjectMessage(item) {
        return `New project started: ${item.project.name} (PIC: ${item.project.primaryPic})`;
    }

    // Format overdue message
    formatOverdueMessage(item) {
        const daysOverdue = Math.abs(item.project.daysUntilDue);
        return `Project "${item.project.name}" is ${daysOverdue} day(s) overdue (PIC: ${item.project.primaryPic})`;
    }

    // Check if status change is critical
    isCriticalStatusChange(change) {
        const criticalStatuses = ['At Risk', 'Need Help', 'Delayed'];
        return criticalStatuses.includes(change.newStatus) || 
               (change.project.priority === 'P0');
    }

    // Show browser notification (if permission granted)
    showBrowserNotification(title, message) {
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification(title, {
                body: message,
                icon: '/favicon.ico',
                tag: 'project-update'
            });
        }
    }

    // Request notification permission
    async requestNotificationPermission() {
        if ('Notification' in window && Notification.permission === 'default') {
            try {
                const permission = await Notification.requestPermission();
                return permission === 'granted';
            } catch (error) {
                console.warn('Could not request notification permission:', error);
                return false;
            }
        }
        return Notification.permission === 'granted';
    }

    // Send email notification
    async sendEmail(subject, message, recipient) {
        if (!this.emailService || !recipient) return;

        try {
            const recipientEmail = CONFIG.TEAM_EMAILS[recipient];
            
            if (!recipientEmail) {
                console.warn(`No email found for ${recipient}`);
                return;
            }

            const templateParams = {
                to_email: recipientEmail,
                subject: subject,
                message: message,
                timestamp: new Date().toLocaleString()
            };

            await this.emailService.send(
                CONFIG.EMAIL_SERVICE.SERVICE_ID,
                CONFIG.EMAIL_SERVICE.TEMPLATE_ID,
                templateParams
            );

            console.log(`Email sent to ${recipient} (${recipientEmail})`);

        } catch (error) {
            console.error('Error sending email:', error);
        }
    }

    // Generate weekly summary
    generateWeeklySummary(data, stats) {
        const summary = {
            totalProjects: stats.total,
            onTrack: stats.onTrack,
            atRisk: stats.atRisk,
            delayed: stats.delayed,
            completed: stats.completed,
            recentCompletions: this.getRecentCompletions(data),
            upcomingDeadlines: this.getUpcomingDeadlines(data),
            teamHealth: this.calculateTeamHealth(stats)
        };

        return summary;
    }

    // Get recently completed projects
    getRecentCompletions(data, daysBack = 7) {
        const allProjects = this.getAllProjects(data);
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - daysBack);

        return allProjects.filter(project => {
            return project.status === 'Completed' && 
                   project.lastUpdated && 
                   project.lastUpdated > cutoffDate;
        });
    }

    // Get projects with upcoming deadlines
    getUpcomingDeadlines(data, daysAhead = 7) {
        const allProjects = this.getAllProjects(data);
        const futureDate = new Date();
        futureDate.setDate(futureDate.getDate() + daysAhead);

        return allProjects.filter(project => {
            return project.endDate && 
                   project.endDate <= futureDate && 
                   project.status !== 'Completed';
        }).sort((a, b) => a.endDate - b.endDate);
    }

    // Calculate overall team health percentage
    calculateTeamHealth(stats) {
        if (stats.total === 0) return 100;
        
        const healthyProjects = stats.onTrack + stats.completed;
        const healthPercentage = Math.round((healthyProjects / stats.total) * 100);
        
        return healthPercentage;
    }

    // Send weekly summary email
    async sendWeeklySummary(summary) {
        if (!this.emailService) return;

        const message = this.formatWeeklySummary(summary);
        
        // Send to all team leads (you can customize this list)
        const teamLeads = ['Austin Ching', 'Armay GUO']; // Add team leads
        
        for (const lead of teamLeads) {
            await this.sendEmail('Weekly Project Summary', message, lead);
        }
    }

    // Format weekly summary message
    formatWeeklySummary(summary) {
        return `Weekly Project Summary:

Total Projects: ${summary.totalProjects}
On Track: ${summary.onTrack} (${Math.round(summary.onTrack/summary.totalProjects*100)}%)
At Risk: ${summary.atRisk}
Delayed: ${summary.delayed}
Completed This Week: ${summary.recentCompletions.length}

Team Health: ${summary.teamHealth}%

Recent Completions:
${summary.recentCompletions.map(p => `• ${p.name} (${p.primaryPic})`).join('\n')}

Upcoming Deadlines:
${summary.upcomingDeadlines.map(p => `• ${p.name} - Due: ${sheetsAPI.formatDate(p.endDate)}`).join('\n')}
`;
    }
}

// Create global instance
const notificationManager = new NotificationManager();
