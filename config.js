// Configuration for SSBU Project Dashboard

const CONFIG = {
    // Google Sheets API Configuration
    GOOGLE_API_KEY: 'AIzaSyDchDTdsKWkr1fnhjzjH6yC3Wo1jyPfziE', // Replace with your Google API key
    SPREADSHEET_ID: '1HhDdL_wScUXLxYiwCoMx4auNkl_3svENooMkPr-Xx0Q', // Your spreadsheet ID
    
    // Sheet names to read from (matching your Google Sheets tabs)
    SHEET_NAMES: {
        SP_CURRENT: '[Q2\'25 Onwards] SS S&P Projects',
        SOLUTIONS_CURRENT: '[Q2\'25 Onwards] SS Solutions Projects', 
        SP_FUTURE: '[Q3\'25 Onwards] SS S&P Projects',
        SOLUTIONS_FUTURE: '[Q3\'25 Onwards] SS Solutions Projects',
        OVERVIEW: 'SSBU Overview'
    },
    
    // Column mappings for your spreadsheet structure
    COLUMNS: {
        PRIORITY: 0,        // Column A - Priority (P0, P1, P2)
        PROJECT_NAME: 1,    // Column B - Project Name
        DESCRIPTION: 2,     // Column C - Description  
        STATUS: 6,          // Column G - Project Status
        PROGRESS: 7,        // Column H - Progress %
        COMPONENT: 8,       // Column I - Component
        SUB_FUNCTION: 10,   // Column K - Sub-Function
        PRIMARY_PIC: 11,    // Column L - Primary PIC
        SECONDARY_PIC: 12,  // Column M - Secondary PIC
        START_DATE: 13,     // Column N - Start Date
        END_DATE: 14,       // Column O - End Date
        LINKS: 15,          // Column P - Important Links
        LAST_UPDATED: 5     // Column F - Last Updated
    },
    
    // Refresh settings
    AUTO_REFRESH_INTERVAL: 5 * 60 * 1000, // 5 minutes in milliseconds
    
    // Notification settings
    EMAIL_SERVICE: {
        SERVICE_ID: 'YOUR_EMAILJS_SERVICE_ID',    // EmailJS service ID
        TEMPLATE_ID: 'YOUR_EMAILJS_TEMPLATE_ID',   // EmailJS template ID  
        USER_ID: 'YOUR_EMAILJS_USER_ID'            // EmailJS user ID
    },
    
    // Team member email mapping (for notifications)
    TEAM_EMAILS: {
        'Austin Ching': 'austin.ching@grab.com',
        'Ankit Malyala Venkat Rao': 'ankit.rao@grab.com',
        'Phyllis Wang': 'phyllis.wang@grab.com',
        'Yue Yang Lim': 'yue.yang.lim@grab.com',
        'Precious Marie Torres': 'precious.torres@grab.com',
        'Armay GUO': 'armay.guo@grab.com',
        'Ferlynne Quek Zhi Ling': 'ferlynne.quek@grab.com',
        'Tu Bui': 'tu.bui@grab.com',
        'Wan Ying Bernice Hoh': 'bernice.hoh@grab.com',
        'Ryan Wong': 'ryan.wong@grab.com',
        'Juan Paolo Dacumos': 'juan.dacumos@grab.com',
        'Vasistha Chowdhary': 'vasistha.chowdhary@grab.com',
        'Esther Ow': 'esther.ow@grab.com'
        // Add more team members as needed
    },
    
    // Status color mapping
    STATUS_COLORS: {
        'Ongoing': 'status-ongoing',
        'Completed': 'status-completed', 
        'Planning': 'status-planning',
        'At Risk': 'status-at-risk',
        'Need Help': 'status-at-risk',
        'Delayed': 'status-delayed',
        'Paused': 'status-delayed',
        'Not Started': 'status-planning'
    },
    
    // Priority definitions
    PRIORITY_LEVELS: {
        'P0': { name: 'Critical', weight: 3 },
        'P1': { name: 'High', weight: 2 },
        'P2': { name: 'Medium', weight: 1 }
    },
    
    // Date format settings
    DATE_FORMAT: 'MMM DD, YYYY',
    
    // Dashboard refresh settings
    SHOW_LOADING: true,
    ANIMATION_DURATION: 300
};

// Validation function
function validateConfig() {
    const errors = [];
    
    if (CONFIG.GOOGLE_API_KEY === 'YOUR_GOOGLE_API_KEY_HERE') {
        errors.push('Google API Key not configured');
    }
    
    if (!CONFIG.SPREADSHEET_ID) {
        errors.push('Spreadsheet ID not configured');
    }
    
    if (errors.length > 0) {
        console.error('Configuration errors:', errors);
        return false;
    }
    
    return true;
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CONFIG;
}
