<div align="center">
  <img src="https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Modern%20virtual%20browser%20sharing%20application%20logo%20with%20blue%20and%20purple%20gradient%2C%20minimalist%20design%2C%20browser%20icon%20with%20share%20symbol&image_size=square" alt="Moer-Link Logo" width="120" height="120">
</div>

<h1 align="center">Moer-Link</h1>
<p align="center">摩尔链接</p>

<p align="center">Moer-Link（摩尔链接）是一款基于虚拟浏览器技术的安全共享工具，通过分享一个网址和验证码，即可让对方在网页中实时观看并操作你指定的浏览器窗口。与传统远程桌面软件（如ToDesk、向日葵）不同，Moer-Link共享的仅仅是一个浏览器窗口而非整个电脑桌面，对方除了你共享的网页外，无法访问你电脑上的任何其他内容，既保护了隐私安全，也实现了更具针对性的协作体验。这一"链接即共享"的方式，以最简洁的互联网产品逻辑，让浏览器的分享与连接变得前所未有的轻盈与高效。</p>

<div align="center">
  <a href="#功能特性">功能特性</a>
  |
  <a href="#架构设计">架构设计</a>
  |
  <a href="#快速开始">快速开始</a>
  |
  <a href="#技术栈">技术栈</a>
  |
  <a href="#项目结构">项目结构</a>
  |
  <a href="#开发指南">开发指南</a>
</div>

<div align="center">
  <a href="README.md">简体中文</a>
  |
  <a href="README.en.md">English</a>
</div>

---

## 🎯 功能特性

| 功能模块 | 说明 | 状态 |
|---------|------|------|
| **一键部署** | 可视化配置虚拟浏览器参数，一键启动 Neko 容器 | ✅ |
| **Docker 状态检测** | 自动检测 Docker 是否安装并运行 | ✅ |
| **cpolar 内网穿透** | 自动安装并启动 cpolar，生成公网访问地址 | ✅ |
| **Neko 虚拟浏览器** | 基于 Chromium 的多人协作虚拟浏览器 | ✅ |
| **API 配置管理** | 支持配置硅基流动等大模型 API | ✅ |
| **交互式模拟器** | 免配置速测两端双向热控功能 | ✅ |
| **AI 辅助生成** | 基于 AI 生成 Docker Compose、启动脚本等配置 | ✅ |

---

## 🏗️ 架构设计

### 系统架构图

```mermaid
graph TD
    subgraph Moer-Link Desktop App["Moer-Link 桌面应用"]
        direction TB
        App["前端界面 (React + Vite)"]
        Preload["Preload 脚本"]
        Main["Electron 主进程"]
        App --> Preload
        Preload --> Main
    end

    subgraph System["系统环境"]
        direction TB
        Docker["Docker Desktop"]
        Cpolar["cpolar 内网穿透"]
    end

    subgraph Cloud["云端服务"]
        direction TB
        SiliconFlow["硅基流动 API"]
        CpolarServer["cpolar 云端服务器"]
    end

    subgraph Container["Docker 容器"]
        direction TB
        Neko["Neko 虚拟浏览器"]
        Chromium["Chromium 浏览器内核"]
        Neko --> Chromium
    end

    Main -->|"检查状态"| Docker
    Main -->|"启动/停止"| Docker
    Main -->|"安装/启动"| Cpolar
    Docker -->|"docker compose"| Neko
    Cpolar -->|"HTTP 隧道"| CpolarServer
    Neko -->|"8080 端口"| Cpolar
    CpolarServer -->|"公网地址"| RemoteUser["远程用户"]
    RemoteUser -->|"浏览器访问"| CpolarServer
    App -->|"API 请求"| SiliconFlow

    style Moer-Link Desktop App fill:#6366f1,color:#fff,stroke:#4f46e5,stroke-width:2px
    style System fill:#10b981,color:#fff,stroke:#059669,stroke-width:2px
    style Cloud fill:#f59e0b,color:#fff,stroke:#d97706,stroke-width:2px
    style Container fill:#ec4899,color:#fff,stroke:#db2777,stroke-width:2px
    style RemoteUser fill:#8b5cf6,color:#fff,stroke:#7c3aed,stroke-width:2px
```

### 架构说明

1. **前端界面** (React + Vite)
   - 提供可视化配置面板，用户可选择浏览器类型、端口、密码等参数
   - 显示 Docker、cpolar、Neko 的实时状态
   - 集成 AI 聊天助手，支持自然语言生成配置

2. **Preload 脚本**
   - 安全地暴露主进程 API 给渲染进程
   - 使用 contextBridge 隔离渲染进程与主进程

3. **Electron 主进程**
   - 处理 Docker 状态检测、容器启动/停止
   - 管理 cpolar 安装和隧道启动
   - 提供 IPC 通信接口

4. **Docker 容器**
   - 运行 Neko 虚拟浏览器，基于 Chromium 内核
   - 支持多人同时访问和协作

5. **内网穿透**
   - 使用 cpolar 将本地 8080 端口映射到公网
   - 远程用户可通过公网地址访问虚拟浏览器

---

## 🚀 快速开始

### 环境要求

| 软件 | 版本 | 说明 |
|------|------|------|
| Node.js | >= 18 | 开发和构建环境 |
| Docker Desktop | >= 20.10 | 运行 Neko 容器 |
| macOS | >= 12 | 打包目标平台 |

### 安装步骤

#### 方式一：直接使用打包好的应用（推荐）

1. 下载最新的安装包：
   - [macOS ARM64 (.dmg)](dist/installers/Moer-Link-1.0.0-arm64.dmg)
   - [macOS ARM64 (.zip)](dist/installers/Moer-Link-1.0.0-arm64-mac.zip)

2. 解压并运行 `Moer-Link.app`

3. 首次运行时，应用会自动检测 Docker 和 cpolar 状态

#### 方式二：从源代码构建

```bash
# 克隆项目
git clone <repository-url>
cd virtual-browser-builder

# 安装依赖
npm install

# 开发模式运行
npm run electron:build
npx electron .

# 打包应用
npm run build:mac-arm
```

### 使用指南

#### 1. 检查环境状态

打开应用后，右侧"一键部署"面板会显示：
- **Docker 状态**: 需显示"✓ 运行中"
- **cpolar 状态**: 需显示"✓ 已安装"
- **Neko 状态**: 显示"已停止"表示待启动

#### 2. 一键启动虚拟浏览器

1. 在左侧配置面板设置参数：
   - 选择浏览器类型 (Chrome/Firefox/Chromium)
   - 设置共享密码和端口
   - 选择内网穿透方式

2. 点击"一键启动虚拟浏览器"按钮

3. 等待容器启动完成，查看公网访问地址

#### 3. 分享给好友

将生成的公网地址和密码分享给好友，好友可在浏览器中访问：
- 普通用户：使用 Guest 密码
- 管理员：使用 Admin 密码

---

## 🛠️ 技术栈

### 前端技术

| 技术 | 版本 | 说明 |
|------|------|------|
| React | 19.x | UI 框架 |
| Vite | 6.x | 构建工具 |
| TypeScript | 5.x | 类型安全 |
| TailwindCSS | 4.x | CSS 框架 |
| Lucide React | 0.x | 图标库 |
| Motion | 12.x | 动画库 |

### 后端技术

| 技术 | 版本 | 说明 |
|------|------|------|
| Electron | 28.x | 桌面应用框架 |
| Node.js | 21.x | 运行时 |
| Docker | 23.x | 容器化部署 |
| Neko | m1k1o/neko | 虚拟浏览器 |
| cpolar | - | 内网穿透工具 |

### 云端服务

| 服务 | 说明 |
|------|------|
| 硅基流动 API | AI 模型服务 |
| cpolar 云端 | 内网穿透服务 |

---

## 📁 项目结构

```
virtual-browser-builder/
├── assets/                    # 静态资源
│   ├── icon.png               # 应用图标
│   └── .aistudio/             # AI Studio 配置
├── bin/                       # 二进制文件
│   └── cpolar                 # cpolar 可执行文件
├── dist/                      # 构建输出
│   ├── electron/              # Electron 主进程编译结果
│   ├── assets/                # 前端资源
│   ├── index.html            # 入口 HTML
│   └── installers/            # 打包安装包
├── electron/                  # Electron 主进程代码
│   ├── main.ts               # 主进程入口
│   └── preload.js            # Preload 脚本
├── src/                       # 前端源代码
│   ├── components/            # React 组件
│   │   └── Simulator.tsx     # 交互式模拟器
│   ├── App.tsx               # 主应用组件
│   ├── main.tsx              # 入口文件
│   ├── types.ts              # TypeScript 类型定义
│   └── index.css             # 全局样式
├── docs/                      # 文档
│   └── architecture.drawio   # 架构图
├── docker-compose.yml         # Docker Compose 配置
├── start.sh                   # 一键启动脚本
├── package.json               # 项目配置
├── vite.config.ts             # Vite 配置
├── tsconfig.json              # TypeScript 配置
└── server.ts                  # 开发服务器
```

### 关键文件说明

| 文件 | 说明 | 重要性 |
|------|------|--------|
| [electron/main.ts](electron/main.ts) | Electron 主进程，处理 Docker/cpolar/Neko 管理 | ⭐⭐⭐ |
| [electron/preload.js](electron/preload.js) | Preload 脚本，安全暴露 API | ⭐⭐⭐ |
| [src/App.tsx](src/App.tsx) | 前端主界面，包含配置面板和部署功能 | ⭐⭐⭐ |
| [src/components/Simulator.tsx](src/components/Simulator.tsx) | 交互式模拟器组件 | ⭐⭐ |
| [docker-compose.yml](docker-compose.yml) | Neko 容器配置模板 | ⭐⭐ |
| [start.sh](start.sh) | 命令行一键启动脚本 | ⭐⭐ |
| [package.json](package.json) | 项目依赖和构建配置 | ⭐⭐⭐ |

---

## 🔧 开发指南

### 构建命令

```bash
# 开发模式
npm run electron:build    # 编译前端和主进程
npx electron .            # 启动 Electron

# 打包命令
npm run build:mac-arm     # 打包 macOS ARM64 (.dmg + .zip)
npm run build:mac-intel   # 打包 macOS x64
npm run build:win         # 打包 Windows

# 清理构建
rm -rf dist/
```

### 调试技巧

1. **打开开发者工具**:
   - 开发模式下自动打开
   - 生产模式下：Cmd + Opt + I

2. **查看日志**:
   - 主进程日志：通过终端查看
   - 渲染进程日志：开发者工具 Console

3. **测试 Docker 检测**:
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

### 代码规范

- 使用 TypeScript 进行类型检查
- 前端代码遵循 React Hooks 规范
- 主进程代码使用 CommonJS 风格（.cjs）
- 提交信息使用 Conventional Commits

---

## 📝 API 配置

### 硅基流动 API

默认配置已内置：
- API 地址: `https://api.siliconflow.cn`
- 模型: `deepseek-chat`

可在应用右上角"模型配置"中修改：
- API 地址
- API 密钥
- 模型名称

### 测试连接

点击"测试连接"按钮验证 API 配置是否正确。

---

## 🐳 Docker 配置

### Neko 容器参数

| 参数 | 默认值 | 说明 |
|------|--------|------|
| 端口 | 8080 | 本地访问端口 |
| 浏览器类型 | chromium | Chrome/Firefox/Chromium |
| 访问密码 | neko_password_123 | Guest 用户密码 |
| 管理员密码 | admin_secure_pass | Admin 用户密码 |
| 平台 | linux/amd64 | 容器平台（兼容 ARM64） |

### 端口映射

```
8080:8080          # HTTP 访问端口
52000-52100:52000-52100/udp  # WebRTC 端口
```

---

## 🔄 cpolar 配置

### 自动安装

应用会自动检测并安装 cpolar：
- 优先安装到 `/usr/local/bin/cpolar`
- 失败时安装到用户数据目录

### 隧道配置

启动后自动创建 HTTP 隧道指向本地 8080 端口：
- 访问地址：`http://localhost:9200` 查看隧道状态
- API 地址：`http://localhost:4040/api/tunnels` 获取隧道信息

---

## 📄 许可证

MIT License

---

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

---

*Made with ❤️ by Moer Team*