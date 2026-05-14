# JAY Cloud - Deployment Guide

## Prerequisites
- Node.js 18+
- npm or yarn
- A domain name (optional, for production)

## Quick Deploy Steps

### 1. Upload to Server
Upload the entire `jay-cloud` folder to your cloud panel hosting.

### 2. Install Dependencies
```bash
# Install root dependencies
npm install

# Install server dependencies
cd server && npm install && cd ..

# Install client dependencies
cd client && npm install && cd ..
```

### 3. Configure Environment
Copy and edit the environment file:
```bash
cp server/.env.production server/.env
```

Edit `server/.env` with your values:
```env
PORT=5000
NODE_ENV=production
JWT_SECRET=your_very_long_random_secret_key_here
JWT_REFRESH_SECRET=your_very_long_random_refresh_key_here
CLIENT_URL=https://your-domain.com
FREE_STORAGE_LIMIT=16106127360
PRICE_PER_GB=10
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_gmail_app_password
```

### 4. Build Client (already done)
```bash
cd client && npm run build && cd ..
```

### 5. Start Server
```bash
cd server && npm start
```

## For Production (Cloud Panel)

### Using PM2 (Recommended)
```bash
# Install PM2
npm install -g pm2

# Start with PM2
cd server
pm2 start index.js --name jay-cloud

# Save PM2 process list
pm2 save

# Setup startup script
pm2 startup
```

### Nginx Reverse Proxy
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### SSL/HTTPS (Let's Encrypt)
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

## Database
The database file is `jaycloud.db` (SQLite). It's automatically created on first run.

**Backup:**
```bash
cp jaycloud.db jaycloud.db.backup
```

## Default Admin Login
- **Email:** admin@jaycloud.com
- **Password:** admin123

⚠️ **Change this password immediately after deployment!**

## Troubleshooting

### Port Already in Use
```bash
# Find process using port 5000
netstat -ano | findstr :5000

# Kill the process
taskkill /F /PID <PID_NUMBER>
```

### Database Issues
```bash
# Delete database to reset (WARNING: loses all data)
rm jaycloud.db
# Restart server - new database will be created
```

### Build Errors
```bash
cd client
rm -rf node_modules dist
npm install
npm run build
```

## File Structure
```
jay-cloud/
├── client/           # React frontend
│   ├── dist/        # Built files (production)
│   └── src/         # Source code
├── server/          # Express backend
│   ├── routes/      # API routes
│   ├── middleware/  # Auth middleware
│   ├── config/      # Database config
│   └── index.js     # Entry point
├── uploads/         # User uploaded files
├── jaycloud.db      # SQLite database
└── package.json     # Root package
```
