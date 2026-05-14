<div align="center">
  <img src="https://raw.githubusercontent.com/jayaswinjay-web/shared-assets/main/screenshots/jay-cloud-demo.svg" width="100%" alt="JAY CLOUD Screenshot">
</div>

<br>

<div align="center">

[![License](https://img.shields.io/github/license/jayaswinjay-web/jay-cloud?style=flat&color=1a8a7a)](LICENSE)
[![Last Commit](https://img.shields.io/github/last-commit/jayaswinjay-web/jay-cloud?style=flat&color=1a8a7a)](https://github.com/jayaswinjay-web/jay-cloud/commits)
[![CI](https://github.com/jayaswinjay-web/jay-cloud/actions/workflows/ci.yml/badge.svg)](https://github.com/jayaswinjay-web/jay-cloud/actions)
[![Repo Size](https://img.shields.io/github/repo-size/jayaswinjay-web/jay-cloud?style=flat&color=1a8a7a)](https://github.com/jayaswinjay-web/jay-cloud)
[![Stars](https://img.shields.io/github/stars/jayaswinjay-web/jay-cloud?style=social)](https://github.com/jayaswinjay-web/jay-cloud)

---

### ⭐ Support This Project — [Star on GitHub](https://github.com/jayaswinjay-web/jay-cloud) ⭐

---

</div>

## Overview

JAY CLOUD is a scalable cloud infrastructure platform offering storage, compute, and deployment solutions for businesses. Built with Node.js, it provides a full-stack architecture for managing cloud resources.

Part of the JAY TECH SOLUTIONS product suite.

## Features

- **File storage** — Upload, manage, and serve files
- **REST API** — Full RESTful API for programmatic access
- **Client dashboard** — Web-based management interface
- **Database** — SQLite-backed persistence (upgradable to PostgreSQL)
- **Deployment ready** — CPanel and server deployment configurations included
- **Static serving** — Built-in static file server for frontend assets

## Quick Start

### Prerequisites

- Node.js 18+
- npm

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

### Production

```bash
npm start
```

## Project Structure

```
jay-cloud/
├── server/             # Node.js backend server
│   ├── routes/         # API route handlers
│   ├── controllers/    # Business logic
│   ├── models/         # Data models
│   └── middleware/     # Express middleware
├── client/             # Frontend dashboard
│   ├── src/            # React/Vue source
│   └── public/         # Static assets
├── static/             # Served static files
├── uploads/            # User uploaded files
├── php/                # PHP integration layer
├── DEPLOYMENT.md       # Deployment guide
├── CPANEL_DEPLOYMENT.md # CPanel-specific instructions
└── package.json
```

## Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed deployment instructions, including CPanel hosting setup.

## About JAY TECH SOLUTIONS

JAY CLOUD is part of the [JAY TECH SOLUTIONS](https://jaytechsoln.in) product suite — a collection of business software products serving 50,000+ users across India.

## Show Your Support

- ⭐ **Star this repo** — helps others discover it
- 🐛 **Report issues** — I respond within 24 hours
- 📬 **Share feedback** — contact@jaytechsoln.in
- ☕ **Buy me a coffee** — [Sponsor](https://github.com/sponsors/jayaswinjay-web)

Made with ❤️ by [Aswin Jay](https://github.com/Aswinajay) — part of [JAY TECH SOLUTIONS](https://jaytechsoln.in)

## License

MIT License
