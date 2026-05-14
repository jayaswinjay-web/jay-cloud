# JAY Cloud - PHP Deployment Guide for cPanel

This guide explains how to deploy JAY Cloud using PHP backend on your cPanel hosting.

---

## Your Domain: http://jaycloud.jaytechsoln.in

---

## Overview

Instead of Node.js, we'll use PHP which is fully supported on all cPanel shared hosting.

**Structure:**
```
jaycloud.jaytechsoln.in/
├── php/                    # Backend API (PHP)
│   ├── api/               # API endpoints
│   ├── includes/          # Config, database, auth
│   ├── .htaccess          # URL routing
│   └── setup-database.php # Database setup
├── client/                 # Frontend (static files)
│   └── dist/             # Built React app
└── uploads/               # User uploaded files
```

---

## Step 1: Create MySQL Database

1. **cPanel** → **MySQL Databases**
2. Create a new database: `ymjovhsr_jaycloud`
3. Create a user with full permissions to this database
4. Save the database name, username, and password

---

## Step 2: Upload Files

Upload the `php` folder contents to:
`/home/ymjovhsr/jaycloud.jaytechsoln.in/`

Upload the `client/dist` folder contents to:
`/home/ymjovhsr/jaycloud.jaytechsoln.in/` (same level as php folder)

**Final structure:**
```
/home/ymjovhsr/jaycloud.jaytechsoln.in/
├── php/
│   ├── api/
│   ├── includes/
│   ├── .htaccess
│   └── setup-database.php
├── client/ (from dist folder)
├── uploads/ (create this folder)
└── index.html
```

---

## Step 3: Configure Database Connection

Edit: `/home/ymjovhsr/jaycloud.jaytechsoln.in/php/includes/config.php`

Update these values with your MySQL credentials:

```php
define('DB_HOST', 'localhost');
define('DB_NAME', 'ymjovhsr_jaycloud');  // Your database name
define('DB_USER', 'ymjovhsr_jaycloud');  // Your database username
define('DB_PASS', 'your_password');       // Your database password

define('JWT_SECRET', 'change_this_to_64_char_random_string');
define('JWT_REFRESH_SECRET', 'change_this_to_64_char_random_string');
define('CLIENT_URL', 'http://jaycloud.jaytechsoln.in');
```

---

## Step 4: Set Folder Permissions

In cPanel Terminal or File Manager:

```bash
chmod 755 /home/ymjovhsr/jaycloud.jaytechsoln.in/php
chmod 755 /home/ymjovhsr/jaycloud.jaytechsoln.in/uploads
chmod 644 /home/ymjovhsr/jaycloud.jaytechsoln.in/php/.htaccess
```

---

## Step 5: Create Database Tables

Visit this URL in your browser:
```
http://jaycloud.jaytechsoln.in/php/setup-database.php
```

You should see:
```
✓ Connected to database
✓ users table created
✓ files table created
✓ folders table created
✓ password_resets table created
✓ refresh_tokens table created
✓ Default admin created:
  Email: admin@jaycloud.com
  Password: admin123
✓ Database setup complete!
```

---

## Step 6: Set Domain Document Root

1. **cPanel** → **Domains** → **Subdomains**
2. Edit subdomain `jaycloud`
3. Set Document Root to: `/home/ymjovhsr/jaycloud.jaytechsoln.in`

Or:
1. **cPanel** → **Domains** → **Zone Editor**
2. Make sure A record points to your server IP

---

## Step 7: Create .htaccess for Root

Create file at: `/home/ymjovhsr/jaycloud.jaytechsoln.in/.htaccess`

```apache
RewriteEngine On
RewriteBase /

# Serve static files
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule ^ index.html [L]
```

Make sure the `.htaccess` from `php/` folder is also there.

---

## Step 8: Test Your Site

Visit: `http://jaycloud.jaytechsoln.in`

You should see the JAY Cloud login page!

**Login with:**
- Email: `admin@jaycloud.com`
- Password: `admin123`

---

## Troubleshooting

### Database Connection Error
- Check your MySQL credentials in `config.php`
- Make sure the database user has permissions

### 500 Internal Server Error
- Check PHP error logs in cPanel
- Make sure `.htaccess` files are uploaded
- Check file permissions (755 for folders, 644 for files)

### 404 Not Found
- Make sure document root is set correctly
- Verify all files are uploaded

### File Upload Not Working
- Make sure `uploads/` folder exists
- Set permissions: `chmod 755 uploads/`

---

## File Permissions Summary

| Folder/File | Permission |
|-------------|------------|
| `/home/ymjovhsr/jaycloud.jaytechsoln.in/` | 755 |
| `php/` folder | 755 |
| `php/includes/` | 755 |
| `php/api/` | 755 |
| `uploads/` | 755 |
| `php/.htaccess` | 644 |
| `php/includes/config.php` | 644 |

---

## Security Checklist

- [ ] Change MySQL password
- [ ] Change JWT_SECRET in config.php
- [ ] Change JWT_REFRESH_SECRET in config.php
- [ ] Change admin password after first login
- [ ] Enable SSL (HTTPS) when ready

---

## Admin Access

**URL:** `http://jaycloud.jaytechsoln.in`

- **Email:** admin@jaycloud.com
- **Password:** admin123

⚠️ **IMPORTANT:** Change the admin password immediately after logging in!

---

## Need Help?

If you encounter issues:
1. Check cPanel error logs
2. Verify all files uploaded correctly
3. Make sure database credentials are correct
4. Check PHP version (requires PHP 7.4+)
