# SSBU Project Dashboard

A real-time web dashboard for monitoring Grab's Self-Serve Business Unit project tracker. Connects directly to your Google Sheets and provides beautiful visualizations, notifications, and team insights.

![Dashboard Preview](https://via.placeholder.com/800x400/667eea/ffffff?text=SSBU+Project+Dashboard)

## 🌟 Features

- **Real-time Data**: Automatically syncs with your Google Sheets every 5 minutes
- **Visual Overview**: Clean, modern interface with status cards and progress indicators
- **Team Views**: Separate dashboards for S&P and Solutions teams
- **Executive Summary**: High-level overview for leadership
- **Smart Alerts**: Browser notifications for status changes and overdue projects
- **Email Notifications**: Optional email alerts for critical updates
- **Mobile Responsive**: Works perfectly on desktop, tablet, and mobile
- **No Server Required**: Runs entirely in the browser

## 🚀 Quick Setup

### 1. Get Google API Key

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable the **Google Sheets API**
4. Go to **Credentials** → **Create Credentials** → **API Key**
5. Copy your API key

### 2. Make Your Spreadsheet Public

1. Open your Google Sheets project tracker
2. Click **Share** → **Change to anyone with the link**
3. Set permission to **Viewer**
4. Copy the spreadsheet ID from the URL

### 3. Configure the Dashboard

1. Download all the project files to a folder
2. Open `config.js` in a text editor
3. Replace `YOUR_GOOGLE_API_KEY_HERE` with your actual API key
4. The spreadsheet ID is already configured: `1HhDdL_wScUXLxYiwCoMx4auNkl_3svENooMkPr-Xx0Q`
5. Save the file

### 4. Deploy (Choose One)

#### Option A: GitHub Pages (Recommended)
1. Create a new GitHub repository
2. Upload all files to the repository
3. Go to Settings → Pages
4. Select source: Deploy from a branch → main
5. Your dashboard will be available at: `https://yourusername.github.io/repository-name`

#### Option B: Vercel (Fastest)
1. Go to [Vercel.com](https://vercel.com)
2. Sign up with GitHub
3. Click "New Project" and import your repository
4. Deploy automatically

#### Option C: Netlify
1. Go to [Netlify.com](https://netlify.com)
2. Drag and drop your project folder
3. Get instant deployment

## 📁 File Structure

```
project-dashboard/
├── index.html              # Main dashboard interface
├── style.css              # Styling and responsive design
├── app.js                 # Main application logic
├── google-sheets.js       # Google Sheets API integration
├── notifications.js       # Alert and notification system
├── config.js             # Configuration file (EDIT THIS)
└── README.md             # This file
```

## ⚙️ Configuration Options

### Basic Settings (config.js)

```javascript
const CONFIG = {
    GOOGLE_API_KEY: 'your-api-key-here',
    SPREADSHEET_ID: '1HhDdL_wScUXLxYiwCoMx4auNkl_3svENooMkPr-Xx0Q',
    AUTO_REFRESH_INTERVAL: 5 * 60 * 1000, // 5 minutes
    // ... other settings
};
```

### Email Notifications (Optional)

To enable email notifications:

1. Sign up for [EmailJS](https://www.emailjs.com/) (free tier: 200 emails/month)
2. Create a service and template
3. Update these values in `config.js`:

```javascript
EMAIL_SERVICE: {
    SERVICE_ID: 'your-service-id',
    TEMPLATE_ID: 'your-template-id',
    USER_ID: 'your-user-id'
}
```

## 🔔 Notification Types

The dashboard provides several types of notifications:

- **Status Change Alerts**: When projects move to "At Risk" or "Delayed"
- **Overdue Notifications**: When projects pass their due date
- **New Project Announcements**: When new projects are added
- **Weekly Summaries**: Automated team health reports
- **Browser Notifications**: Real-time alerts while dashboard is open

## 📊 Dashboard Sections

### 1. Overview Cards
- Total projects count
- Projects on track, at risk, and delayed
- Color-coded status indicators

### 2. Urgent Alerts
- Projects requiring immediate attention
- Overdue items
- At-risk P0 projects

### 3. Team Dashboards
- **S&P Team**: Strategy & Planning projects
- **Solutions Team**: Implementation projects
- **Executive View**: High-level summary for leadership

### 4. Recent Updates
- Timeline of recent project changes
- Last updated timestamps
- Activity feed

## 🎨 Customization

### Change Colors
Edit the CSS variables in `style.css`:

```css
:root {
    --primary-color: #667eea;
    --success-color: #48bb78;
    --warning-color: #ed8936;
    --danger-color: #f56565;
}
```

### Add Team Members
Update the email mapping in `config.js`:

```javascript
TEAM_EMAILS: {
    'Your Name': 'your.email@grab.com',
    // ... other team members
}
```

### Modify Refresh Rate
Change the auto-refresh interval in `config.js`:

```javascript
AUTO_REFRESH_INTERVAL: 3 * 60 * 1000, // 3 minutes
```

## 🔧 Troubleshooting

### Common Issues

**"API key invalid"**
- Double-check your Google API key
- Make sure Google Sheets API is enabled
- Verify the API key has no extra spaces

**"Sheet not found"**
- Ensure your spreadsheet is set to "Anyone with link can view"
- Check the spreadsheet ID in the URL
- Verify sheet names match exactly (including special characters)

**No data showing**
- Open browser developer console (F12)
- Check for error messages
- Verify your spreadsheet has data in the expected format

**Notifications not working**
- Allow browser notifications when prompted
- Check EmailJS configuration if using email alerts
- Verify team email addresses are correct

### Browser Console Logs

The dashboard provides detailed logging. Open Developer Tools (F12) and check the Console tab for:
- Data loading progress
- API responses
- Error messages
- Notification status

## 📱 Mobile Usage

The dashboard is fully responsive and works on all devices:
- **Desktop**: Full dashboard with all features
- **Tablet**: Optimized layout with touch-friendly controls
- **Mobile**: Stacked layout with essential information

## 🔐 Security Notes

- Google API key is restricted to Sheets API only
- Spreadsheet is read-only (viewer access)
- No sensitive data is stored locally
- All communication uses HTTPS

## 🆘 Support

If you need help:

1. Check the browser console for errors (F12 → Console)
2. Verify your Google Sheets configuration
3. Test API key with [Google's API Explorer](https://developers.google.com/sheets/api/reference/rest/v4/spreadsheets.values/get)

## 🚀 Advanced Features

### Weekly Email Reports
The system can automatically send weekly summary emails to team leads. Configure in `notifications.js`.

### Custom Webhook Integration
Add webhook endpoints for integration with other tools like Slack bots or JIRA.

### Data Export
All project data can be exported programmatically for reporting or backup purposes.

---

## 📄 License

This project is created for Grab's internal use. Modify and distribute as needed within your organization.

---

**Ready to get started?** Just update your API key in `config.js` and deploy! 🎉
