# cPanel Deployment Guide for JAY Cloud

This guide will help you deploy JAY Cloud on cPanel shared hosting.

## Prerequisites

1. cPanel account with **Node.js application support**
2. SSH access (optional, but recommended)
3. FileZilla or cPanel File Manager for uploading files

---

## Step 1: Prepare Files Locally

### Clean up unnecessary files
Remove these folders before uploading:
```
jay-cloud/
├── node_modules/          # DELETE (we'll reinstall)
├── server/node_modules/   # DELETE (we'll reinstall)
├── client/node_modules/   # DELETE (we'll reinstall)
├── client/dist/           # KEEP THIS
├── uploads/               # KEEP THIS (or start fresh)
└── jaycloud.db           # KEEP THIS (or start fresh)
```

### Required structure after cleanup:
```
jay-cloud/
├── client/
│   └── dist/              # Built frontend files
├── server/
│   ├── config/
│   ├── middleware/
│   ├── routes/
│   ├── services/
│   ├── uploads/           # Create this folder
│   ├── index.js
│   ├── package.json
│   └── .env               # You need to create this
├── uploads/
├── jaycloud.db
├── package.json
└── .env                   # Copy from .env.production
```

---

## Step 2: Upload Files to cPanel

### Using File Manager:
1. Log into cPanel
2. Go to **File Manager**
3. Navigate to `public_html` or your domain's root
4. Create a folder called `jay-cloud`
5. Upload all your project files

### Using FTP:
1. Connect using FTP credentials
2. Navigate to `public_html`
3. Create `jay-cloud` folder
4. Upload all files

---

## Step 3: Set Up Node.js Application in cPanel

### Option A: Using cPanel Node.js Selector

1. Log into cPanel
2. Find **Node.js Application** in the Software section
3. Click **Create Application**
4. Fill in the form:
   - **Application root:** `~/jay-cloud/server`
   - **Application URL:** `your-domain.com` (or leave empty for subdomain)
   - **Application start file:** `index.js`
   - **Node.js version:** `18` or `20` (select highest available)
5. Click **Create**
6. Set Environment Variables:
   - Click **Edit Environment Variables**
   - Add these variables:
     ```
     PORT=5000
     NODE_ENV=production
     CLIENT_URL=https://your-domain.com
     JWT_SECRET=your_random_64_character_string
     JWT_REFRESH_SECRET=another_random_64_character_string
     FREE_STORAGE_LIMIT=16106127360
     SMTP_HOST=smtp.gmail.com
     SMTP_PORT=587
     SMTP_USER=your_email@gmail.com
     SMTP_PASS=your_gmail_app_password
     ```

### Option B: Manual Setup (if Node.js Selector not available)

1. Open **Terminal** in cPanel (if available)
2. Navigate to your project:
   ```bash
   cd ~/jay-cloud
   ```
3. Install dependencies:
   ```bash
   npm install
   cd server
   npm install
   ```
4. Create `.env` file:
   ```bash
   nano server/.env
   ```
5. Start the app:
   ```bash
   node server/index.js
   ```

---

## Step 4: Configure Domain/Subdomain (Optional)

### For subdomain.domain.com:
1. Go to **Domains** → **Subdomains**
2. Create subdomain: `app` (or your choice)
3. Document root: `~/jay-cloud/client/dist`
4. Save

### For domain.com:
1. Set main domain's document root to `~/jay-cloud/client/dist`

---

## Step 5: Configure Reverse Proxy (Important!)

If you're using a subdomain, you need to proxy requests to your Node.js app.

### Using .htaccess (Recommended for cPanel):
Create this `.htaccess` file in `~/jay-cloud/client/dist/.htaccess`:

```apache
<IfModule mod_rewrite.c>
    RewriteEngine On
    RewriteBase /
    
    # Proxy API requests to Node.js server
    RewriteRule ^api/(.*)$ http://localhost:5000/api/$1 [P,L]
    
    # Serve static files
    RewriteCond %{REQUEST_FILENAME} !-f
    RewriteCond %{REQUEST_FILENAME} !-d
    RewriteRule ^ index.html [L]
</IfModule>
```

**Note:** The above requires `mod_proxy` enabled. If not available, you'll need to run the frontend separately or use a different hosting for the backend.

### Alternative: Use cPanel's Setup Website Proxy (if available)

---

## Step 6: Start the Application

### From Node.js Application interface:
1. Click **Start/Restart** on your Node.js app
2. Check the log for errors

### Verify it's running:
```bash
curl http://localhost:5000/api/health
```

---

## Step 7: Update Client API URL

Update the client's API base URL to match your server:

1. Edit `client/dist/assets/index-*.js` (the built file)
2. Search for `localhost:5000` and replace with your domain
3. Or set the `CLIENT_URL` environment variable

Or rebuild the client with correct API URL:
```bash
cd client
npm run build
```

---

## Troubleshooting

### Common Issues:

#### 1. "Module not found" errors
```bash
cd ~/jay-cloud
rm -rf node_modules server/node_modules
npm install
cd server
npm install
```

#### 2. Database permission errors
```bash
chmod 644 ~/jay-cloud/jaycloud.db
chmod 755 ~/jay-cloud
chmod 755 ~/jay-cloud/uploads
```

#### 3. App not starting
Check the Node.js application logs in cPanel.

#### 4. Database not persisting
sql.js saves to file. Ensure the path is writable:
```bash
ls -la ~/jay-cloud/jaycloud.db
```

### Port Already in Use:
If port 5000 is in use, change `PORT` in environment variables to another port (e.g., 3000 or 8080).

---

## File Permissions

Set these permissions:
```bash
chmod 755 ~/jay-cloud
chmod 755 ~/jay-cloud/server
chmod 755 ~/jay-cloud/uploads
chmod 644 ~/jay-cloud/jaycloud.db
chmod 644 ~/jay-cloud/server/.env
```

---

## Default Admin Login

After deployment:
- **Email:** admin@jaycloud.com
- **Password:** admin123

⚠️ **IMPORTANT:** Change this password immediately!

---

## Security Checklist

- [ ] Change JWT_SECRET and JWT_REFRESH_SECRET
- [ ] Change admin password
- [ ] Enable SSL (Let's Encrypt) in cPanel
- [ ] Set proper file permissions
- [ ] Configure SMTP properly for emails

---

## Need Help?

If you encounter issues:
1. Check cPanel error logs
2. Check Node.js application logs
3. Verify environment variables are set correctly
4. Ensure all files were uploaded completely
