// Google Sheets API Integration

class GoogleSheetsAPI {
    constructor() {
        this.baseUrl = 'https://sheets.googleapis.com/v4/spreadsheets';
        this.cache = new Map();
        this.lastFetchTime = null;
    }

    // Main method to fetch all project data
    async fetchAllProjectData() {
        try {
            if (!validateConfig()) {
                throw new Error('Invalid configuration. Please check your API key and spreadsheet ID.');
            }

            const promises = [
                this.fetchSheetData(CONFIG.SHEET_NAMES.SP_CURRENT),
                this.fetchSheetData(CONFIG.SHEET_NAMES.SOLUTIONS_CURRENT),
                this.fetchSheetData(CONFIG.SHEET_NAMES.SP_FUTURE),
                this.fetchSheetData(CONFIG.SHEET_NAMES.SOLUTIONS_FUTURE)
            ];

            const [spCurrent, solutionsCurrent, spFuture, solutionsFuture] = await Promise.all(promises);

            const processedData = {
                spTeam: {
                    current: this.processProjectData(spCurrent, 'S&P'),
                    future: this.processProjectData(spFuture, 'S&P')
                },
                solutionsTeam: {
                    current: this.processProjectData(solutionsCurrent, 'Solutions'),
                    future: this.processProjectData(solutionsFuture, 'Solutions')
                }
            };

            this.lastFetchTime = new Date();
            return processedData;

        } catch (error) {
            console.error('Error fetching project data:', error);
            throw error;
        }
    }

    // Fetch data from a specific sheet
    async fetchSheetData(sheetName) {
        try {
            const encodedSheetName = encodeURIComponent(sheetName);
            const url = `${this.baseUrl}/${CONFIG.SPREADSHEET_ID}/values/${encodedSheetName}?key=${CONFIG.GOOGLE_API_KEY}`;
            
            console.log(`Fetching data from sheet: ${sheetName}`);
            
            const response = await fetch(url);
            
            if (!response.ok) {
                if (response.status === 403) {
                    throw new Error('API key invalid or quota exceeded');
                } else if (response.status === 404) {
                    throw new Error(`Sheet "${sheetName}" not found`);
                } else {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
            }
            
            const data = await response.json();
            return data.values || [];
            
        } catch (error) {
            console.error(`Error fetching sheet ${sheetName}:`, error);
            throw error;
        }
    }

    // Process raw sheet data into structured project objects
    processProjectData(rawData, teamName) {
        if (!rawData || rawData.length < 2) {
            console.warn(`No data found for ${teamName} team`);
            return [];
        }

        const projects = [];
        
        // Skip header row (index 0) and process data rows
        for (let i = 1; i < rawData.length; i++) {
            const row = rawData[i];
            
            // Skip empty rows or rows without project names
            if (!row || !row[CONFIG.COLUMNS.PROJECT_NAME]) {
                continue;
            }

            const project = {
                id: `${teamName.toLowerCase()}_${i}`,
                team: teamName,
                priority: this.cleanValue(row[CONFIG.COLUMNS.PRIORITY]),
                name: this.cleanValue(row[CONFIG.COLUMNS.PROJECT_NAME]),
                description: this.cleanValue(row[CONFIG.COLUMNS.DESCRIPTION]),
                status: this.cleanValue(row[CONFIG.COLUMNS.STATUS]),
                progress: this.parseProgress(row[CONFIG.COLUMNS.PROGRESS]),
                component: this.cleanValue(row[CONFIG.COLUMNS.COMPONENT]),
                subFunction: this.cleanValue(row[CONFIG.COLUMNS.SUB_FUNCTION]),
                primaryPic: this.cleanValue(row[CONFIG.COLUMNS.PRIMARY_PIC]),
                secondaryPic: this.cleanValue(row[CONFIG.COLUMNS.SECONDARY_PIC]),
                startDate: this.parseDate(row[CONFIG.COLUMNS.START_DATE]),
                endDate: this.parseDate(row[CONFIG.COLUMNS.END_DATE]),
                links: this.cleanValue(row[CONFIG.COLUMNS.LINKS]),
                lastUpdated: this.parseDate(row[CONFIG.COLUMNS.LAST_UPDATED])
            };

            // Add computed fields
            project.isOverdue = this.isProjectOverdue(project);
            project.statusClass = CONFIG.STATUS_COLORS[project.status] || 'status-unknown';
            project.priorityWeight = CONFIG.PRIORITY_LEVELS[project.priority]?.weight || 0;
            project.daysUntilDue = this.getDaysUntilDue(project.endDate);

            projects.push(project);
        }

        return projects;
    }

    // Helper method to clean and normalize cell values
    cleanValue(value) {
        if (!value || value === '') return '';
        return String(value).trim();
    }

    // Parse progress percentage from various formats
    parseProgress(value) {
        if (!value) return 0;
        
        const str = String(value).replace('%', '');
        const num = parseFloat(str);
        
        return isNaN(num) ? 0 : Math.min(Math.max(num, 0), 100);
    }

    // Parse dates from various formats
    parseDate(value) {
        if (!value) return null;
        
        try {
            const date = new Date(value);
            return isNaN(date.getTime()) ? null : date;
        } catch (error) {
            return null;
        }
    }

    // Check if project is overdue
    isProjectOverdue(project) {
        if (!project.endDate || project.status === 'Completed') {
            return false;
        }
        
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const endDate = new Date(project.endDate);
        endDate.setHours(0, 0, 0, 0);
        
        return endDate < today;
    }

    // Get days until due (negative if overdue)
    getDaysUntilDue(endDate) {
        if (!endDate) return null;
        
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const due = new Date(endDate);
        due.setHours(0, 0, 0, 0);
        
        const diffTime = due - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        return diffDays;
    }

    // Generate dashboard statistics
    generateStats(allProjects) {
        const stats = {
            total: allProjects.length,
            onTrack: 0,
            atRisk: 0,
            delayed: 0,
            completed: 0,
            overdue: 0,
            byPriority: { P0: 0, P1: 0, P2: 0 },
            byTeam: { 'S&P': 0, 'Solutions': 0 }
        };

        allProjects.forEach(project => {
            // Count by status
            switch (project.status) {
                case 'Ongoing':
                case 'Planning':
                    stats.onTrack++;
                    break;
                case 'At Risk':
                case 'Need Help':
                    stats.atRisk++;
                    break;
                case 'Delayed':
                case 'Paused':
                    stats.delayed++;
                    break;
                case 'Completed':
                    stats.completed++;
                    break;
            }

            // Count overdue
            if (project.isOverdue) {
                stats.overdue++;
            }

            // Count by priority
            if (stats.byPriority.hasOwnProperty(project.priority)) {
                stats.byPriority[project.priority]++;
            }

            // Count by team
            if (stats.byTeam.hasOwnProperty(project.team)) {
                stats.byTeam[project.team]++;
            }
        });

        return stats;
    }

    // Find projects that need attention
    findUrgentProjects(allProjects) {
        return allProjects.filter(project => {
            return (project.status === 'At Risk' || 
                   project.status === 'Need Help' || 
                   project.status === 'Delayed' ||
                   project.isOverdue) && 
                   project.status !== 'Completed';
        }).sort((a, b) => {
            // Sort by priority first, then by days overdue
            if (a.priorityWeight !== b.priorityWeight) {
                return b.priorityWeight - a.priorityWeight;
            }
            if (a.isOverdue && b.isOverdue) {
                return a.daysUntilDue - b.daysUntilDue;
            }
            return a.isOverdue ? -1 : 1;
        });
    }

    // Find recently updated projects
    findRecentUpdates(allProjects, daysBack = 7) {
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - daysBack);

        return allProjects.filter(project => {
            return project.lastUpdated && project.lastUpdated > cutoffDate;
        }).sort((a, b) => {
            return b.lastUpdated - a.lastUpdated;
        }).slice(0, 10); // Limit to 10 most recent
    }

    // Format date for display
    formatDate(date) {
        if (!date) return 'Not set';
        
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }

    // Get last fetch time
    getLastFetchTime() {
        return this.lastFetchTime;
    }
}

// Create global instance
const sheetsAPI = new GoogleSheetsAPI();
