<div align="center">
  <h1>☁️ JAY CLOUD</h1>
  <p><em>Scalable cloud infrastructure platform for businesses</em></p>

  <p>
    <img src="https://img.shields.io/badge/language-JavaScript-F7DF1E?style=flat-square&logo=javascript" alt="JavaScript">
    <img src="https://img.shields.io/badge/runtime-Node.js-339933?style=flat-square&logo=nodedotjs" alt="Node.js">
    <img src="https://img.shields.io/badge/database-SQLite-003B57?style=flat-square&logo=sqlite" alt="SQLite">
    <img src="https://img.shields.io/badge/license-MIT-blue?style=flat-square" alt="License">
  </p>
</div>

![License](https://img.shields.io/github/license/jayaswinjay-web/jay-cloud?style=flat&color=1a8a7a)
![Last Commit](https://img.shields.io/github/last-commit/jayaswinjay-web/jay-cloud?style=flat&color=1a8a7a)
![CI](https://github.com/jayaswinjay-web/jay-cloud/actions/workflows/ci.yml/badge.svg)
![GitHub Repo](https://img.shields.io/github/repo-size/jayaswinjay-web/jay-cloud?style=flat&color=1a8a7a)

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

## License

MIT License
