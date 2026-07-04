<div align="center">
  <img src="https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Modern%20virtual%20browser%20sharing%20application%20logo%20with%20blue%20and%20purple%20gradient%2C%20minimalist%20design%2C%20browser%20icon%20with%20share%20symbol&image_size=square" alt="Moer-Link Logo" width="120" height="120">
</div>

<h1 align="center">Moer-Link</h1>
<p align="center">One-click virtual browser sharing & desktop app packaging deployment platform without code or command line</p>

<div align="center">
  <a href="#features">Features</a>
  |
  <a href="#architecture">Architecture</a>
  |
  <a href="#quick-start">Quick Start</a>
  |
  <a href="#tech-stack">Tech Stack</a>
  |
  <a href="#project-structure">Project Structure</a>
  |
  <a href="#development-guide">Development Guide</a>
</div>

<div align="center">
  <a href="README.md">简体中文</a>
  |
  <a href="README.en.md">English</a>
</div>

---

## 🎯 Features

| Module | Description | Status |
|--------|-------------|--------|
| **One-Click Deployment** | Visual configuration of virtual browser parameters, one-click start Neko container | ✅ |
| **Docker Status Detection** | Auto-detect Docker installation and running status | ✅ |
| **cpolar Intranet Penetration** | Auto-install and start cpolar, generate public access URL | ✅ |
| **Neko Virtual Browser** | Multi-user collaborative virtual browser based on Chromium | ✅ |
| **API Configuration** | Support configuration of SiliconFlow and other LLM APIs | ✅ |
| **Interactive Simulator** | Zero-configuration quick test for bidirectional remote control | ✅ |
| **AI-Assisted Generation** | AI-generated Docker Compose, startup scripts and configurations | ✅ |

---

## 🏗️ Architecture

### System Architecture Diagram

```mermaid
graph TD
    subgraph Moer-Link Desktop App["Moer-Link Desktop App"]
        direction TB
        App["Frontend (React + Vite)"]
        Preload["Preload Script"]
        Main["Electron Main Process"]
        App --> Preload
        Preload --> Main
    end

    subgraph System["System Environment"]
        direction TB
        Docker["Docker Desktop"]
        Cpolar["cpolar Intranet Penetration"]
    end

    subgraph Cloud["Cloud Services"]
        direction TB
        SiliconFlow["SiliconFlow API"]
        CpolarServer["cpolar Cloud Server"]
    end

    subgraph Container["Docker Container"]
        direction TB
        Neko["Neko Virtual Browser"]
        Chromium["Chromium Browser Engine"]
        Neko --> Chromium
    end

    Main -->|"Check Status"| Docker
    Main -->|"Start/Stop"| Docker
    Main -->|"Install/Start"| Cpolar
    Docker -->|"docker compose"| Neko
    Cpolar -->|"HTTP Tunnel"| CpolarServer
    Neko -->|"Port 8080"| Cpolar
    CpolarServer -->|"Public URL"| RemoteUser["Remote User"]
    RemoteUser -->|"Browser Access"| CpolarServer
    App -->|"API Request"| SiliconFlow

    style Moer-Link Desktop App fill:#6366f1,color:#fff,stroke:#4f46e5,stroke-width:2px
    style System fill:#10b981,color:#fff,stroke:#059669,stroke-width:2px
    style Cloud fill:#f59e0b,color:#fff,stroke:#d97706,stroke-width:2px
    style Container fill:#ec4899,color:#fff,stroke:#db2777,stroke-width:2px
    style RemoteUser fill:#8b5cf6,color:#fff,stroke:#7c3aed,stroke-width:2px
```

### Architecture Description

1. **Frontend** (React + Vite)
   - Provide visual configuration panel for browser type, port, password and other parameters
   - Display real-time status of Docker, cpolar, and Neko
   - Integrated AI chat assistant for natural language configuration generation

2. **Preload Script**
   - Securely expose main process APIs to renderer process
   - Use contextBridge to isolate renderer process from main process

3. **Electron Main Process**
   - Handle Docker status detection, container start/stop
   - Manage cpolar installation and tunnel startup
   - Provide IPC communication interface

4. **Docker Container**
   - Run Neko virtual browser based on Chromium engine
   - Support multi-user simultaneous access and collaboration

5. **Intranet Penetration**
   - Use cpolar to map local port 8080 to public network
   - Remote users can access virtual browser via public URL

---

## 🚀 Quick Start

### Requirements

| Software | Version | Description |
|----------|---------|-------------|
| Node.js | >= 18 | Development and build environment |
| Docker Desktop | >= 20.10 | Run Neko container |
| macOS | >= 12 | Target platform for packaging |

### Installation

#### Option 1: Use Packaged App (Recommended)

1. Download the latest installer:
   - [macOS ARM64 (.dmg)](dist/installers/Moer-Link-1.0.0-arm64.dmg)
   - [macOS ARM64 (.zip)](dist/installers/Moer-Link-1.0.0-arm64-mac.zip)

2. Extract and run `Moer-Link.app`

3. On first run, the app will automatically detect Docker and cpolar status

#### Option 2: Build from Source

```bash
# Clone the repository
git clone <repository-url>
cd virtual-browser-builder

# Install dependencies
npm install

# Run in development mode
npm run electron:build
npx electron .

# Package the app
npm run build:mac-arm
```

### Usage Guide

#### 1. Check Environment Status

After opening the app, the "One-Click Deployment" panel on the right shows:
- **Docker Status**: Should show "✓ Running"
- **cpolar Status**: Should show "✓ Installed"
- **Neko Status**: Shows "Stopped" when ready to start

#### 2. One-Click Start Virtual Browser

1. Set parameters in the left configuration panel:
   - Select browser type (Chrome/Firefox/Chromium)
   - Set sharing password and port
   - Select intranet penetration method

2. Click "One-Click Start Virtual Browser" button

3. Wait for container startup and check the public access URL

#### 3. Share with Friends

Share the generated public URL and password with friends. They can access via browser:
- Guest user: Use Guest password
- Admin user: Use Admin password

---

## 🛠️ Tech Stack

### Frontend Technology

| Technology | Version | Description |
|------------|---------|-------------|
| React | 19.x | UI Framework |
| Vite | 6.x | Build Tool |
| TypeScript | 5.x | Type Safety |
| TailwindCSS | 4.x | CSS Framework |
| Lucide React | 0.x | Icon Library |
| Motion | 12.x | Animation Library |

### Backend Technology

| Technology | Version | Description |
|------------|---------|-------------|
| Electron | 28.x | Desktop App Framework |
| Node.js | 21.x | Runtime |
| Docker | 23.x | Container Deployment |
| Neko | m1k1o/neko | Virtual Browser |
| cpolar | - | Intranet Penetration Tool |

### Cloud Services

| Service | Description |
|---------|-------------|
| SiliconFlow API | AI Model Service |
| cpolar Cloud | Intranet Penetration Service |

---

## 📁 Project Structure

```
virtual-browser-builder/
├── assets/                    # Static Resources
│   ├── icon.png               # App Icon
│   └── .aistudio/             # AI Studio Configuration
├── bin/                       # Binary Files
│   └── cpolar                 # cpolar Executable
├── dist/                      # Build Output
│   ├── electron/              # Electron Main Process Build
│   ├── assets/                # Frontend Assets
│   ├── index.html            # Entry HTML
│   └── installers/            # Packaged Installers
├── electron/                  # Electron Main Process Code
│   ├── main.ts               # Main Process Entry
│   └── preload.js            # Preload Script
├── src/                       # Frontend Source Code
│   ├── components/            # React Components
│   │   └── Simulator.tsx     # Interactive Simulator
│   ├── App.tsx               # Main App Component
│   ├── main.tsx              # Entry File
│   ├── types.ts              # TypeScript Type Definitions
│   └── index.css             # Global Styles
├── docs/                      # Documentation
│   └── architecture.drawio   # Architecture Diagram
├── docker-compose.yml         # Docker Compose Configuration
├── start.sh                   # One-Click Startup Script
├── package.json               # Project Configuration
├── vite.config.ts             # Vite Configuration
├── tsconfig.json              # TypeScript Configuration
└── server.ts                  # Development Server
```

### Key Files

| File | Description | Importance |
|------|-------------|------------|
| [electron/main.ts](electron/main.ts) | Electron main process, handles Docker/cpolar/Neko management | ⭐⭐⭐ |
| [electron/preload.js](electron/preload.js) | Preload script, securely exposes APIs | ⭐⭐⭐ |
| [src/App.tsx](src/App.tsx) | Main frontend interface with configuration panel and deployment | ⭐⭐⭐ |
| [src/components/Simulator.tsx](src/components/Simulator.tsx) | Interactive simulator component | ⭐⭐ |
| [docker-compose.yml](docker-compose.yml) | Neko container configuration template | ⭐⭐ |
| [start.sh](start.sh) | Command-line one-click startup script | ⭐⭐ |
| [package.json](package.json) | Project dependencies and build configuration | ⭐⭐⭐ |

---

## 🔧 Development Guide

### Build Commands

```bash
# Development mode
npm run electron:build    # Build frontend and main process
npx electron .            # Start Electron

# Packaging commands
npm run build:mac-arm     # Package macOS ARM64 (.dmg + .zip)
npm run build:mac-intel   # Package macOS x64
npm run build:win         # Package Windows

# Clean build
rm -rf dist/
```

### Debugging Tips

1. **Open DevTools**:
   - Automatically opens in development mode
   - Production mode: Cmd + Opt + I

2. **View Logs**:
   - Main process logs: View via terminal
   - Renderer process logs: DevTools Console

3. **Test Docker Detection**:
   ```bash
   node -e "
   const fs = require('fs');
   const { exec } = require('child_process');
   const dockerPath = '/Applications/Docker.app/Contents/Resources/bin/docker';
   if (fs.existsSync(dockerPath)) {
     exec(\`\${dockerPath} info\`, (e) => {
       console.log('Docker running:', !e);
     });
   } else {
     console.log('Docker not found');
   }
   "
   ```

### Code Standards

- Use TypeScript for type checking
- Follow React Hooks conventions for frontend code
- Use CommonJS style for main process code (.cjs)
- Use Conventional Commits for commit messages

---

## 📝 API Configuration

### SiliconFlow API

Built-in default configuration:
- API Base URL: `https://api.siliconflow.cn`
- Model: `deepseek-chat`

Configurable in the "Model Configuration" panel:
- API Base URL
- API Key
- Model Name

### Test Connection

Click "Test Connection" button to verify API configuration.

---

## 🐳 Docker Configuration

### Neko Container Parameters

| Parameter | Default | Description |
|-----------|---------|-------------|
| Port | 8080 | Local access port |
| Browser Type | chromium | Chrome/Firefox/Chromium |
| Access Password | neko_password_123 | Guest password |
| Admin Password | admin_secure_pass | Admin password |
| Platform | linux/amd64 | Container platform (ARM64 compatible) |

### Port Mapping

```
8080:8080          # HTTP access port
52000-52100:52000-52100/udp  # WebRTC ports
```

---

## 🔄 cpolar Configuration

### Auto Installation

The app automatically detects and installs cpolar:
- Priority: `/usr/local/bin/cpolar`
- Fallback: User data directory

### Tunnel Configuration

Auto-creates HTTP tunnel pointing to local port 8080:
- Dashboard: `http://localhost:9200` to view tunnel status
- API: `http://localhost:4040/api/tunnels` to get tunnel info

---

## 📄 License

MIT License

---

## 🤝 Contributing

Welcome to submit Issues and Pull Requests!

---

*Made with ❤️ by Moer Team*