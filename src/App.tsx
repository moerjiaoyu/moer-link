import React, { useState, useRef, useEffect } from 'react';
import { 
  Monitor, Cpu, Terminal, Shield, RefreshCw, Key, Settings, 
  Send, Sparkles, Check, Copy, Download, Globe, Server, 
  Layers, ExternalLink, Play, CheckSquare, Info, AlertTriangle, 
  FolderPlus, ChevronRight, HelpCircle, Laptop, BookOpen, AppWindow,
  Cog, Eye, EyeOff, X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Simulator from './components/Simulator';
import { VBrowserConfig, GeneratedFiles, ChatMessage } from './types';

// 默认 API 配置
const DEFAULT_API_CONFIG = {
  apiBaseUrl: 'https://api.siliconflow.cn',
  apiKey: 'sk-lovjjztiaclkahunatyqhtykdiprgrexarodwhlnzrvwdqwp',
  modelName: 'deepseek-chat'
};

// 从 localStorage 加载 API 配置
function loadApiConfig() {
  try {
    const saved = localStorage.getItem('vbb_api_config');
    if (saved) {
      return { ...DEFAULT_API_CONFIG, ...JSON.parse(saved) };
    }
  } catch (e) {
    console.error('Failed to load API config:', e);
  }
  return DEFAULT_API_CONFIG;
}

// 保存 API 配置到 localStorage
function saveApiConfig(config: typeof DEFAULT_API_CONFIG) {
  try {
    localStorage.setItem('vbb_api_config', JSON.stringify(config));
  } catch (e) {
    console.error('Failed to save API config:', e);
  }
}

export default function App() {
  // API 配置状态
  const [apiConfig, setApiConfig] = useState(loadApiConfig());
  const [showSettings, setShowSettings] = useState(false);
  const [showApiKey, setShowApiKey] = useState(false);
  const [tempApiConfig, setTempApiConfig] = useState(apiConfig);
  const [apiStatus, setApiStatus] = useState<'unknown' | 'testing' | 'ok' | 'fail'>('unknown');

  // 保存 API 配置
  const handleSaveApiConfig = () => {
    setApiConfig(tempApiConfig);
    saveApiConfig(tempApiConfig);
    setShowSettings(false);
    setApiStatus('unknown');
  };

  // 测试 API 连接
  const handleTestApi = async () => {
    setApiStatus('testing');
    try {
      const response = await fetch(`${tempApiConfig.apiBaseUrl}/v1/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${tempApiConfig.apiKey}`
        },
        body: JSON.stringify({
          model: tempApiConfig.modelName,
          messages: [{ role: 'user', content: 'hi' }],
          max_tokens: 5
        })
      });
      if (response.ok) {
        setApiStatus('ok');
      } else {
        setApiStatus('fail');
      }
    } catch (e) {
      setApiStatus('fail');
    }
  };

  // Configuration State
  const [config, setConfig] = useState<VBrowserConfig>({
    configType: 'neko',
    platform: 'linux',
    tunnelType: 'cpolar',
    browserType: 'chrome',
    password: 'neko_password_123',
    adminPassword: 'admin_secure_pass',
    customPort: 8080,
    maxViewers: 10
  });

  // Generated Outputs State
  const [activeTab, setActiveTab] = useState<'docker' | 'script' | 'electron' | 'guide'>('docker');
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  
  // Custom generated files based on selections
  const [generated, setGenerated] = useState<GeneratedFiles>({
    dockerCompose: '',
    electronMain: '',
    launchScript: '',
    readme: ''
  });

  // Chatbot State
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      sender: 'assistant',
      text: '你好！我是您的虚拟浏览器与共享技术顾问。我已经为您准备好了一套全套的无代码化/低代码配置方案。在左侧选择您的配置选项，我可以为您一键生成 Docker 容器配置、自动化隧道内网穿透脚本，以及封装为无需代码的 Electron 桌面端外壳脚本。您也可以在下方输入任何定制化需求（例如：“我想集成 Firefox 并且限制只能有 5 个人访问”），我会为您实时生成并适配配置！',
      timestamp: new Date()
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // One-Click Deployment State
  const [dockerStatus, setDockerStatus] = useState<'running' | 'installed' | 'not-installed' | 'checking'>('checking');
  const [cpolarStatus, setCpolarStatus] = useState<'installed' | 'not-installed' | 'checking'>('checking');
  const [nekoStatus, setNekoStatus] = useState<'running' | 'stopped' | 'checking'>('checking');
  const [deploying, setDeploying] = useState(false);
  const [installingCpolar, setInstallingCpolar] = useState(false);
  const [deployOutput, setDeployOutput] = useState('');
  const [cpolarPublicUrl, setCpolarPublicUrl] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  // Auto Scroll Chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isChatLoading]);

  // Generate static local configuration fallback dynamically
  const generateLocalConfigs = (cfg: VBrowserConfig) => {
    const isWin = cfg.platform === 'windows';
    
    // 1. Docker Compose Generation
    const dockerCompose = `version: "3.8"

services:
  neko:
    image: m1k1o/neko:${cfg.browserType}
    platform: linux/amd64
    restart: always
    ports:
      - "${cfg.customPort}:8080"
      - "52000-52100:52000-52100/udp"
    environment:
      - NEKO_PASSWORD=${cfg.password}
      - NEKO_PASSWORD_ADMIN=${cfg.adminPassword}
      - NEKO_BIND=:8080
      - NEKO_EPR=:52000-52100
      - NEKO_ICELITE=true
    volumes:
      - neko-shared-downloads:/home/neko/Downloads
    shm_size: "2gb"

volumes:
  neko-shared-downloads:
    driver: local`;

    // 2. Launching Shell Script
    const launchScript = isWin 
? `@echo off
title 虚拟浏览器一键共享启动器 (Windows)
echo ===================================================
echo [!] 正在检查 Docker 环境...
docker --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] 未检测到 Docker 运行环境，请先安装并启动 Docker Desktop!
    pause
    exit /b
)

echo [1/3] 正在启动 Neko 虚拟浏览器镜像 (端口: ${cfg.customPort})...
docker compose up -d

echo [2/3] 正在配置内网穿透工具 ${cfg.tunnelType}...
if "${cfg.tunnelType}"=="cpolar" (
    echo [!] 启动 cpolar 隧道指向本地端口 ${cfg.customPort}...
    echo 请在浏览器中打开 http://localhost:9200 配置您的 cpolar 账号密码
    start http://localhost:9200
    cpolar http ${cfg.customPort}
) else if "${cfg.tunnelType}"=="chmlfrp" (
    echo [!] 启动 chmlfrp 隧道代理...
    echo 请确保本地已配置好 chmlfrp.ini 配置文件
    chmlfrp -c chmlfrp.ini
) else (
    echo [!] 未设置自动隧道，请使用本地局域网IP进行连接:
    ipconfig | findstr "IPv4"
)

echo [3/3] 部署完毕！分享给好友以下密钥以供连接:
echo ---------------------------------------------------
echo 访问密码(Guest): ${cfg.password}
echo 管理员密码(Admin): ${cfg.adminPassword}
echo ---------------------------------------------------
pause`
: `#!/bin/bash
# 虚拟浏览器一键共享启动器 (Linux/macOS)
echo "==================================================="
echo "[!] 正在检查 Docker 运行状态..."
if ! command -v docker &> /dev/null; then
    echo "[ERROR] 未检测到 Docker，请先安装 Docker: https://docs.docker.com/get-docker/"
    exit 1
fi

echo "[1/3] 启动 Docker 容器 (端口: ${cfg.customPort})..."
docker compose up -d

echo "[2/3] 正在配置内网穿透工具 ${cfg.tunnelType}..."
if [ "${cfg.tunnelType}" = "cpolar" ]; then
    echo "[!] 启动 cpolar 隧道指向本地端口 ${cfg.customPort}..."
    echo "请在浏览器中打开 http://localhost:9200 配置您的 cpolar 账号"
    if [ "$(uname)" = "Darwin" ]; then
        open http://localhost:9200
    fi
    cpolar http ${cfg.customPort}
elif [ "${cfg.tunnelType}" = "chmlfrp" ]; then
    echo "[!] 启动 chmlfrp 隧道代理..."
    echo "请确保本地已配置好 chmlfrp.ini 配置文件"
    chmlfrp -c chmlfrp.ini
else
    echo "[!] 未设置自动隧道，请使用本地局域网IP进行连接:"
    ifconfig | grep "inet " | grep -v 127.0.0.1
fi

echo "[3/3] 部署完毕！分享给好友以下密钥以供连接:"
echo "---------------------------------------------------"
echo "访问密码(Guest): ${cfg.password}"
echo "管理员密码(Admin): ${cfg.adminPassword}"
echo "---------------------------------------------------"`;

    // 3. Electron Code-free App Shell Wrapper (main.js)
    const electronMain = `const { app, BrowserWindow } = require('electron');

let mainWindow;

function createLauncherWindow() {
  mainWindow = new BrowserWindow({
    width: 1100,
    height: 800,
    title: "虚拟浏览器极简共享连接端",
    resizable: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  // 1. 无代码GUI交互：渲染本地配置引导页面，用户填入分享的 URL 和验证码
  mainWindow.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(\`
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>极简浏览器共享连接器</title>
      <link href="https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css" rel="stylesheet">
      <style>
        body { background: #0f172a; color: #f1f5f9; font-family: sans-serif; }
      </style>
    </head>
    <body class="flex items-center justify-center min-h-screen p-6">
      <div class="w-full max-w-md bg-slate-800 p-8 rounded-2xl border border-slate-700 shadow-xl space-y-6">
        <div class="text-center">
          <h2 class="text-xl font-bold text-indigo-400">🌐 极简虚拟浏览器共享客户端</h2>
          <p class="text-xs text-slate-400 mt-2">无需代码与命令行，输入对方分享的链接和密码一键接入远程浏览器窗口</p>
        </div>
        
        <div class="space-y-4">
          <div>
            <label class="block text-xs font-semibold text-slate-400 uppercase">1. 公网连接地址 (URL)</label>
            <input id="shareUrl" type="text" placeholder="http://xxxx.cpolar.cn" class="w-full mt-1 px-4 py-2 bg-slate-900 border border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-white font-mono">
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-400 uppercase">2. 访问安全密码</label>
            <input id="sharePassword" type="password" value="${cfg.password}" class="w-full mt-1 px-4 py-2 bg-slate-900 border border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-white font-mono">
          </div>
          <button id="connectBtn" class="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-md transition-colors">
            立即连接远程窗口
          </button>
        </div>
        
        <script>
          document.getElementById('connectBtn').addEventListener('click', () => {
            const url = document.getElementById('shareUrl').value;
            const pass = document.getElementById('sharePassword').value;
            if(!url) { alert('请输入有效的分享链接！'); return; }
            // 拼接带自动认证密码的 Neko / BrowserServer 页面
            const finalUrl = url + '?password=' + encodeURIComponent(pass);
            window.location.href = finalUrl;
          });
        </script>
      </div>
    </body>
    </html>
  \`));
}

app.whenReady().then(() => {
  createLauncherWindow();
  
  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createLauncherWindow();
  });
});

app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') app.quit();
});`;

    // 4. GUI Desktop Packaging Readme Guide
    const readme = `# 🛠️ 虚拟浏览器一键打包发布桌面客户端指南

> “如何将它包装成一个无需任何代码配置、双击即可运行的桌面程序？”
> 以下是将您配置一键打包为 Windows (.exe) 和 macOS (.dmg/.app) 独立安装包的专业生产级流程：

### 🎯 步骤一：创建本地工作目录
1. 在本地电脑新建一个文件夹，命名为 \`virtual-browser-desktop\`
2. 在该文件夹下创建两个文件，内容直接拷贝对应的选项卡：
   - 创建 \`main.js\` ➡️ 复制并粘贴 **【桌面客户端 GUI】** 选项卡中的完整代码
   - 创建 \`package.json\` ➡️ 复制并粘贴下方的依赖描述

### 📦 步骤二：声明多平台依赖配置 (package.json)
在新文件夹中创建 \`package.json\` 并写入以下代码（已预先配置好 Windows 和 macOS 的多端编译流水线）：
\`\`\`json
{
  "name": "virtual-browser-client",
  "version": "1.0.0",
  "description": "极简免代码虚拟浏览器共享连接客户端",
  "main": "main.js",
  "scripts": {
    "start": "electron .",
    "build:win": "electron-builder --win --x64",
    "build:mac-intel": "electron-builder --mac --x64",
    "build:mac-arm": "electron-builder --mac --arm64",
    "build:all": "electron-builder --win --mac"
  },
  "build": {
    "appId": "com.vbrowser.sharing",
    "productName": "Moer-Link",
    "directories": {
      "output": "dist"
    },
    "win": {
      "target": ["nsis", "portable"],
      "icon": "icon.ico"
    },
    "mac": {
      "target": ["dmg", "zip"],
      "icon": "icon.icns",
      "category": "public.app-category.utilities"
    },
    "nsis": {
      "oneClick": false,
      "allowToChangeInstallationDirectory": true,
      "createDesktopShortcut": true,
      "createStartMenuShortcut": true
    }
  },
  "devDependencies": {
    "electron": "^22.0.0",
    "electron-builder": "^23.6.0"
  }
}
\`\`\`

### 🚀 步骤三：初始化本地打包环境
1. 打开您的终端（Terminal，macOS/Linux）或命令提示符（CMD/PowerShell，Windows）。
2. 进入刚刚创建好的本地工作文件夹：
   \`\`\`bash
   cd virtual-browser-desktop
   \`\`\`
3. 运行本地包依赖下载（会自动下载 Electron 以及多平台打包编译器）：
   \`\`\`bash
   npm install
   \`\`\`

### 🖥️ 步骤四：运行调试与极速一键打包

#### 1. 本地免编译测试运行 (快速测试连接)
如果只想在本机运行免去安装包编译时间，请键入：
   \`\`\`bash
   npm start
   \`\`\`

#### 2. 编译打包 Windows 独立端 (.exe) 🟢
若您在 Windows 系统下，想要给好友打包一个单文件 \`.exe\` 客户端（或 NSIS 极简向导安装程序），请运行：
   \`\`\`bash
   npm run build:win
   \`\`\`
*编译完成后，可在 \`dist/\` 文件夹下找到 \`Moer-Link Setup 1.0.0.exe\` 与便携免安装版。*

#### 3. 编译打包苹果 macOS 客户端 (.dmg / .app) 🍏
若要为苹果 Mac 电脑打包，可在 macOS 终端上根据处理器类型运行：
* **针对 M1 / M2 / M3 芯片的 Mac 电脑 (Apple Silicon)：**
   \`\`\`bash
   npm run build:mac-arm
   \`\`\`
* **针对英特尔处理器的旧款 Mac 电脑 (Intel Core)：**
   \`\`\`bash
   npm run build:mac-intel
   \`\`\`
*编译完成后，可在 \`dist/\` 目录下直接双击安装 \`.dmg\` 安装器，或直接拖拽 \`.app\` 文件至应用程序文件夹即可使用。*`;

    return { dockerCompose, launchScript, electronMain, readme };
  };

  // Pre-populate with initial configuration on load or config change
  useEffect(() => {
    const outputs = generateLocalConfigs(config);
    setGenerated(outputs);
  }, [config]);

  // Handle live form input change
  const handleConfigChange = (key: keyof VBrowserConfig, value: any) => {
    const updated = { ...config, [key]: value };
    setConfig(updated);
  };

  // Trigger API Generation using direct LLM API call
  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: inputMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputMessage('');
    setIsChatLoading(true);

    try {
      const systemPrompt = `You are a professional Virtual Browser and Browser Sharing deployment architect.
Your task is to generate complete, functional configuration code and step-by-step guidance for a virtual browser sharing setup based on user inputs:
- Configuration Type: ${config.configType || 'Neko (Multiplayer Docker)'}
- Target Platform: ${config.platform || 'Linux/Docker'}
- Inward Tunneling: ${config.tunnelType || 'cpolar'}
- Sharing Security Password: ${config.password || 'neko_password_123'}
- Service Port: ${config.customPort || '8080'}

You MUST generate the configurations fully without any truncated blocks, shortcuts, or generic placeholders.
Provide output strictly formatted as a JSON object matching this schema:
{
  "explanation": "A friendly, comprehensive, markdown-formatted explanation of how to deploy and configure this exact setup on the user's platform. Include terminal commands and pre-requisites.",
  "dockerCompose": "A fully functional docker-compose.yml configuration with appropriate port mapping, environment variables (NEKO_PASSWORD, NEKO_PASSWORD_ADMIN, etc.), volume mounts, and network configurations.",
  "electronMain": "A clean, functional Electron main.js file that wraps the shared virtual browser URL with proper desktop menu, security constraints, and login code.",
  "launchScript": "A complete, executable shell or batch script (e.g., start.sh or start.bat) that automates Docker launch, starts the tunnel tool, and echo-prints the public sharing URL.",
  "additionalConfigs": "Additional configuration info such as custom tunnel YAML, .env configurations, or dependency configurations."
}

Ensure that all parameters (such as the password '${config.password}', service port '${config.customPort}', etc.) are actively injected and configured in the generated scripts and docker-compose configurations. Be precise, accurate, and professional.`;

      const response = await fetch(`${apiConfig.apiBaseUrl}/v1/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiConfig.apiKey}`
        },
        body: JSON.stringify({
          model: apiConfig.modelName,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: inputMessage || "Generate a standard multiplayer virtual browser sharing configuration with a secure password." }
          ],
          response_format: { type: 'json_object' }
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`API 请求失败 (${response.status}): ${errorText}`);
      }

      const data = await response.json();
      const responseText = data.choices[0]?.message?.content || "{}";
      const parsed = JSON.parse(responseText);
      
      const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'assistant',
        text: parsed.explanation || '我已根据您的定制诉求完成了配置计算。请在右侧查阅已同步更新的代码块。',
        timestamp: new Date(),
        generatedFiles: {
          dockerCompose: parsed.dockerCompose,
          electronMain: parsed.electronMain,
          launchScript: parsed.launchScript,
          readme: parsed.readme || parsed.additionalConfigs
        }
      };

      setMessages(prev => [...prev, aiMsg]);

      // If LLM returned specialized code, update the active tab content
      if (parsed.dockerCompose || parsed.electronMain || parsed.launchScript) {
        setGenerated({
          dockerCompose: parsed.dockerCompose || generated.dockerCompose,
          electronMain: parsed.electronMain || generated.electronMain,
          launchScript: parsed.launchScript || generated.launchScript,
          readme: parsed.readme || parsed.additionalConfigs || generated.readme
        });
        
        // Auto switch tab to highlight AI generated changes
        if (parsed.dockerCompose) setActiveTab('docker');
        else if (parsed.electronMain) setActiveTab('electron');
        else if (parsed.launchScript) setActiveTab('script');
      }

    } catch (err: any) {
      console.error(err);
      setMessages(prev => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: 'assistant',
          text: `⚠️ 抱歉，AI 接口调用失败。已回退到本地高可靠配置引擎。\n\n错误详情: ${err.message}\n\n请在右上角"设置"中检查 API 配置。`,
          timestamp: new Date()
        }
      ]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const copyToClipboard = (text: string | undefined, field: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  // Check Docker status on load
  useEffect(() => {
    const checkDependencies = async () => {
      try {
        if (window.moerLink) {
          const docker = await window.moerLink.checkDocker();
          if (docker.installed && docker.running) {
            setDockerStatus('running');
          } else if (docker.installed) {
            setDockerStatus('installed');
          } else {
            setDockerStatus('not-installed');
          }

          const cpolar = await window.moerLink.checkCpolar();
          setCpolarStatus(cpolar.installed ? 'installed' : 'not-installed');

          const neko = await window.moerLink.checkNekoStatus();
          setNekoStatus(neko.running ? 'running' : 'stopped');
        } else {
          setDockerStatus('not-installed');
          setCpolarStatus('not-installed');
          setNekoStatus('stopped');
        }
      } catch (e) {
        console.error('Failed to check dependencies:', e);
        setDockerStatus('not-installed');
        setCpolarStatus('not-installed');
        setNekoStatus('stopped');
      }
    };

    checkDependencies();
  }, []);

  // Install cpolar
  const handleInstallCpolar = async () => {
    if (!window.moerLink) return;
    setInstallingCpolar(true);
    try {
      const result = await window.moerLink.installCpolar();
      if (result.success) {
        setCpolarStatus('installed');
        setDeployOutput('cpolar 安装成功！');
      } else {
        setDeployOutput(`安装失败: ${result.message}`);
      }
    } catch (e) {
      setDeployOutput('安装失败，请手动安装 cpolar');
    } finally {
      setInstallingCpolar(false);
    }
  };

  // One-click deploy
  const handleOneClickDeploy = async () => {
    if (!window.moerLink) return;
    setDeploying(true);
    setDeployOutput('');

    try {
      setDeployOutput('1/3 正在启动 Neko 虚拟浏览器容器...\n');
      const nekoResult = await window.moerLink.startNeko({
        browserType: config.browserType,
        port: config.customPort,
        password: config.password,
        adminPassword: config.adminPassword,
      });

      if (!nekoResult.success) {
        setDeployOutput(`容器启动失败: ${nekoResult.error}`);
        return;
      }

      setDeployOutput('2/3 容器启动成功，等待服务就绪...\n');
      await new Promise(resolve => setTimeout(resolve, 5000));

      setDeployOutput('3/3 检查服务状态...\n');
      const status = await window.moerLink.checkNekoStatus();
      if (status.running) {
        setNekoStatus('running');
        setDeployOutput('虚拟浏览器服务启动成功！\n\n访问地址: http://localhost:' + config.customPort + '\n密码: ' + config.password);
        
        if (cpolarStatus === 'installed') {
          setDeployOutput('正在启动 cpolar 内网穿透...\n');
          const cpolarResult = await window.moerLink.startCpolar(config.customPort);
          if (cpolarResult.success) {
            if (cpolarResult.tunnels && cpolarResult.tunnels.length > 0) {
              const publicUrl = cpolarResult.tunnels[0].public_url;
              setCpolarPublicUrl(publicUrl);
              setDeployOutput(`公网地址: ${publicUrl}`);
            }
          }
        }
      } else {
        setDeployOutput('服务启动失败，请查看 Docker 日志');
      }
    } catch (e: any) {
      setDeployOutput('部署失败: ' + e.message);
    } finally {
      setDeploying(false);
    }
  };

  // Stop Neko
  const handleStopNeko = async () => {
    if (!window.moerLink) return;
    try {
      await window.moerLink.stopNeko();
      await window.moerLink.stopCpolar();
      setNekoStatus('stopped');
      setCpolarPublicUrl('');
      setDeployOutput('服务已停止');
    } catch (e) {
      setDeployOutput('停止失败');
    }
  };

  // Open virtual browser
  const openVirtualBrowser = () => {
    if (window.moerLink) {
      window.moerLink.openUrl(`http://localhost:${config.customPort}`);
    } else {
      window.open(`http://localhost:${config.customPort}`, '_blank');
    }
  };

  // Refresh status
  const refreshStatus = async () => {
    if (!window.moerLink) return;
    setRefreshing(true);
    try {
      const docker = await window.moerLink.checkDocker();
      if (docker.installed && docker.running) {
        setDockerStatus('running');
      } else if (docker.installed) {
        setDockerStatus('installed');
      } else {
        setDockerStatus('not-installed');
      }

      const cpolar = await window.moerLink.checkCpolar();
      setCpolarStatus(cpolar.installed ? 'installed' : 'not-installed');

      const neko = await window.moerLink.checkNekoStatus();
      setNekoStatus(neko.running ? 'running' : 'stopped');
    } catch (e) {
      console.error('Failed to refresh status:', e);
    } finally {
      setRefreshing(false);
    }
  };

  // Open Docker Desktop
  const openDockerDesktop = async () => {
    if (!window.moerLink) return;
    await window.moerLink.openDockerDesktop();
    setTimeout(() => {
      refreshStatus();
    }, 5000);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans" id="vbrowser-builder-app">
      {/* 1. Global Navigation Top Header */}
      <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-600 rounded-xl text-white shadow-md shadow-indigo-900/30 flex items-center justify-center">
            <Globe size={24} className="animate-spin-slow" />
          </div>
          <div>
            <h1 className="font-bold text-lg text-white tracking-tight flex items-center gap-2">
              Moer-Link
              <span className="text-xs bg-indigo-500/10 text-indigo-300 font-mono px-2 py-0.5 rounded-full border border-indigo-500/20">
                v1.1 Desktop Packager
              </span>
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              无需代码与命令行的一键虚拟浏览器共享 & 桌面应用封装部署平台
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <span className="hidden md:inline-flex items-center gap-1.5 text-xs text-emerald-400 font-medium bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
            Cloud Dev Server Live
          </span>
          
          {/* API 配置按钮 */}
          <button 
            onClick={() => { setTempApiConfig(apiConfig); setShowSettings(true); }}
            className="text-xs font-semibold text-slate-400 hover:text-white flex items-center gap-1 transition-colors border border-slate-800 hover:border-slate-700 bg-slate-900 px-3 py-1.5 rounded-lg"
          >
            <Cog size={13} />
            模型配置
          </button>

          <a 
            href="https://github.com/m1k1o/neko" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-xs font-semibold text-slate-400 hover:text-white flex items-center gap-1 transition-colors border border-slate-800 hover:border-slate-700 bg-slate-900 px-3 py-1.5 rounded-lg"
          >
            <BookOpen size={13} />
            Neko 开源库
          </a>
        </div>
      </header>

      {/* API 配置弹窗 */}
      {showSettings && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => setShowSettings(false)}>
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 max-w-md w-full mx-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-white flex items-center gap-2">
                <Cog size={18} className="text-indigo-400" />
                大模型 API 配置
              </h3>
              <button onClick={() => setShowSettings(false)} className="text-slate-400 hover:text-white">
                <X size={18} />
              </button>
            </div>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">API 地址</label>
                <input
                  type="text"
                  value={tempApiConfig.apiBaseUrl}
                  onChange={(e) => setTempApiConfig({ ...tempApiConfig, apiBaseUrl: e.target.value })}
                  placeholder="https://api.siliconflow.cn"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
                />
                <p className="text-[10px] text-slate-500">硅基流动地址: https://api.siliconflow.cn</p>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">API 密钥</label>
                <div className="relative">
                  <input
                    type={showApiKey ? 'text' : 'password'}
                    value={tempApiConfig.apiKey}
                    onChange={(e) => setTempApiConfig({ ...tempApiConfig, apiKey: e.target.value })}
                    placeholder="sk-..."
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 pr-10 text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowApiKey(!showApiKey)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                  >
                    {showApiKey ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">模型名称</label>
                <input
                  type="text"
                  value={tempApiConfig.modelName}
                  onChange={(e) => setTempApiConfig({ ...tempApiConfig, modelName: e.target.value })}
                  placeholder="deepseek-chat"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
                />
                <p className="text-[10px] text-slate-500">推荐: deepseek-chat, Qwen/Qwen2.5-72B-Instruct 等</p>
              </div>

              {/* API 测试状态 */}
              {apiStatus !== 'unknown' && (
                <div className={`p-2 rounded-lg text-xs flex items-center gap-2 ${
                  apiStatus === 'testing' ? 'bg-amber-500/10 text-amber-400' :
                  apiStatus === 'ok' ? 'bg-emerald-500/10 text-emerald-400' :
                  'bg-red-500/10 text-red-400'
                }`}>
                  {apiStatus === 'testing' && <RefreshCw size={12} className="animate-spin" />}
                  {apiStatus === 'ok' && <Check size={12} />}
                  {apiStatus === 'fail' && <AlertTriangle size={12} />}
                  {apiStatus === 'testing' ? '正在测试连接...' :
                   apiStatus === 'ok' ? '连接成功！API 配置正常' :
                   '连接失败，请检查配置'}
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <button
                  onClick={handleTestApi}
                  disabled={apiStatus === 'testing'}
                  className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1 disabled:opacity-50"
                >
                  {apiStatus === 'testing' ? <RefreshCw size={12} className="animate-spin" /> : <Shield size={12} />}
                  测试连接
                </button>
                <button
                  onClick={handleSaveApiConfig}
                  className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1"
                >
                  <Check size={12} />
                  保存配置
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 md:px-6 py-8 space-y-8">
        
        {/* SECTION A: INTERACTIVE SANDBOX SIMULATOR (HIGH VALUE HIGHLIGHT) */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <span className="w-1.5 h-5 bg-indigo-500 rounded-sm"></span>
              第一步：即时交互式共享模拟器（免配置速测）
            </h2>
            <span className="text-xs text-slate-400">两端双向热控 & 验证码代解仿真</span>
          </div>
          <Simulator 
            configuredPassword={config.password} 
            configuredPort={config.customPort} 
          />
        </section>

        {/* SECTION B: NO-CODE COMPILATION ENGINE & CHAT ASSISTANT */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-4">
          
          {/* COLUMN 1: CONFIGURATION CONTROLLERS (lg:col-span-4) */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
              <div className="border-b border-slate-800 pb-4">
                <h3 className="font-bold text-sm text-white flex items-center gap-2">
                  <Settings size={16} className="text-indigo-400" />
                  可视化方案参数配置
                </h3>
                <p className="text-xs text-slate-500 mt-1">自动重新计算生成专属部署代码</p>
              </div>

              {/* Deployment Type selection */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">共享架构方案</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => handleConfigChange('configType', 'neko')}
                    className={`px-3 py-2 text-left rounded-xl border text-xs font-semibold transition-all flex flex-col gap-1 ${
                      config.configType === 'neko'
                        ? 'border-indigo-500 bg-indigo-600/10 text-white'
                        : 'border-slate-800 hover:border-slate-700 bg-slate-900/50 text-slate-400'
                    }`}
                  >
                    <span className="font-bold text-xs text-white">Neko 多人协作</span>
                    <span className="text-[10px] font-normal text-slate-400 opacity-80">画面广播，接力控制</span>
                  </button>
                  <button
                    onClick={() => handleConfigChange('configType', 'browserserver')}
                    className={`px-3 py-2 text-left rounded-xl border text-xs font-semibold transition-all flex flex-col gap-1 ${
                      config.configType === 'browserserver'
                        ? 'border-indigo-500 bg-indigo-600/10 text-white'
                        : 'border-slate-800 hover:border-slate-700 bg-slate-900/50 text-slate-400'
                    }`}
                  >
                    <span className="font-bold text-xs text-white">BrowserServer</span>
                    <span className="text-[10px] font-normal text-slate-400 opacity-80">7x24常驻, 纯API挂载</span>
                  </button>
                </div>
              </div>

              {/* Platform and OS selection */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">目标服务器系统环境</label>
                <select 
                  value={config.platform}
                  onChange={(e) => handleConfigChange('platform', e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2 text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="linux">Linux Server (带有 Docker)</option>
                  <option value="windows">Windows Host (WSL2 或 CMD 脚本)</option>
                  <option value="macos">macOS Terminal (Homebrew)</option>
                  <option value="wsl">Windows WSL2 内置 Linux 环境</option>
                </select>
              </div>

              {/* Browser engine */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">内置虚拟浏览器核心</label>
                <div className="grid grid-cols-3 gap-2">
                  {['chrome', 'firefox', 'chromium'].map((browser) => (
                    <button
                      key={browser}
                      onClick={() => handleConfigChange('browserType', browser)}
                      className={`py-1.5 rounded-lg border text-[11px] font-semibold uppercase tracking-wider transition-all ${
                        config.browserType === browser
                          ? 'border-indigo-500 bg-indigo-500/15 text-white'
                          : 'border-slate-800 hover:border-slate-700 bg-slate-900/30 text-slate-400'
                      }`}
                    >
                      {browser}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tunneling Tool selection */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">一键公网穿透模块</label>
                <select
                  value={config.tunnelType}
                  onChange={(e) => handleConfigChange('tunnelType', e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2 text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="cpolar">cpolar 极速穿透 (中国节点优化)</option>
                  <option value="chmlfrp">chmlfrp 免费隧道 (无需注册公网)</option>
                  <option value="custom-ip">本地局域网专线 IP 直连 (无需外网)</option>
                </select>
              </div>

              {/* Password and Port Credentials */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-[11px] font-semibold text-slate-400 uppercase">共享连接验证码/密码</label>
                  <input
                    type="text"
                    value={config.password}
                    onChange={(e) => handleConfigChange('password', e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-[11px] font-semibold text-slate-400 uppercase">Docker 本地端口</label>
                  <input
                    type="number"
                    value={config.customPort}
                    onChange={(e) => handleConfigChange('customPort', parseInt(e.target.value) || 8080)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
                  />
                </div>
              </div>

              {/* Info Tips for users */}
              <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl flex gap-3 items-start text-xs text-slate-400">
                <Info size={16} className="text-indigo-400 flex-shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <strong className="text-slate-300">为什么选择 Docker 容器?</strong>
                  <p className="leading-relaxed">
                    在沙盒容器中虚拟运行 Chrome 可以完美隔离任何 Cookie、登录态以及本地物理桌面。对方无法嗅探到你本机的任何密码和文件！
                  </p>
                </div>
              </div>
            </div>

            {/* QUICK LINK TO DESKTOP PACKAGER */}
            <div className="p-5 bg-gradient-to-r from-indigo-950 to-indigo-900/60 border border-indigo-500/20 rounded-2xl space-y-3">
              <h4 className="font-bold text-xs text-indigo-300 uppercase tracking-widest flex items-center gap-1.5">
                <AppWindow size={14} />
                如何变成桌面程序免配置？
              </h4>
              <p className="text-xs text-indigo-200/80 leading-relaxed">
                无需用户打开命令行敲打 Docker，可将此配置脚本利用 Electron 打包为一个独立的绿色的 <code className="bg-indigo-950 px-1 py-0.5 rounded font-mono text-white text-[10px]">.exe</code> 或 <code className="bg-indigo-950 px-1 py-0.5 rounded font-mono text-white text-[10px]">.dmg</code> 软件。
                用户只需双击打开，输入对方分享的验证码，即可在软件窗口里操作，非常简单。
              </p>
              <button 
                onClick={() => setActiveTab('electron')}
                className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1"
              >
                查看桌面端打包方案
                <ChevronRight size={14} />
              </button>
            </div>

            {/* ONE-CLICK DEPLOYMENT PANEL */}
            <div className="p-5 bg-gradient-to-r from-emerald-950 to-emerald-900/60 border border-emerald-500/20 rounded-2xl space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-xs text-emerald-300 uppercase tracking-widest flex items-center gap-1.5">
                  <Play size={14} />
                  一键部署虚拟浏览器
                </h4>
                <button
                  onClick={refreshStatus}
                  className="p-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 transition-all"
                  title="刷新状态"
                >
                  <RefreshCw size={12} className={refreshing ? 'animate-spin' : ''} />
                </button>
              </div>
              
              {/* Status Checks */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <Cpu size={12} />
                    Docker 状态
                  </span>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      dockerStatus === 'running' ? 'bg-emerald-500/20 text-emerald-400' :
                      dockerStatus === 'installed' ? 'bg-amber-500/20 text-amber-400' :
                      dockerStatus === 'not-installed' ? 'bg-red-500/20 text-red-400' :
                      'bg-slate-500/20 text-slate-400'
                    }`}>
                      {dockerStatus === 'running' ? '✓ 运行中' :
                       dockerStatus === 'installed' ? '⚠️ 未启动' :
                       dockerStatus === 'not-installed' ? '❌ 未安装' :
                       '检查中...'}
                    </span>
                    {dockerStatus === 'installed' && (
                      <button
                        onClick={openDockerDesktop}
                        className="p-1 rounded bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 transition-all"
                        title="启动 Docker Desktop"
                      >
                        <Play size={10} />
                      </button>
                    )}
                  </div>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <Globe size={12} />
                    cpolar 内网穿透
                  </span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    cpolarStatus === 'installed' ? 'bg-emerald-500/20 text-emerald-400' :
                    cpolarStatus === 'not-installed' ? 'bg-amber-500/20 text-amber-400' :
                    'bg-slate-500/20 text-slate-400'
                  }`}>
                    {cpolarStatus === 'installed' ? '✓ 已安装' :
                     cpolarStatus === 'not-installed' ? '⚠️ 未安装' :
                     '检查中...'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <Monitor size={12} />
                    Neko 虚拟浏览器
                  </span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    nekoStatus === 'running' ? 'bg-emerald-500/20 text-emerald-400' :
                    nekoStatus === 'stopped' ? 'bg-slate-500/20 text-slate-400' :
                    'bg-slate-500/20 text-slate-400'
                  }`}>
                    {nekoStatus === 'running' ? '✓ 运行中' :
                     nekoStatus === 'stopped' ? '已停止' :
                     '检查中...'}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-2">
                {nekoStatus !== 'running' ? (
                  <button
                    onClick={handleOneClickDeploy}
                    disabled={deploying || dockerStatus !== 'running'}
                    className="col-span-2 py-3 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 disabled:cursor-not-allowed text-white rounded-xl text-xs font-bold transition-all shadow-lg flex items-center justify-center gap-2"
                  >
                    {deploying ? (
                      <>
                        <RefreshCw size={14} className="animate-spin" />
                        部署中...
                      </>
                    ) : (
                      <>
                        <Play size={14} />
                        一键启动虚拟浏览器
                      </>
                    )}
                  </button>
                ) : (
                  <>
                    <button
                      onClick={() => openVirtualBrowser()}
                      className="py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1"
                    >
                      <ExternalLink size={12} />
                      打开虚拟浏览器
                    </button>
                    <button
                      onClick={handleStopNeko}
                      className="py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1"
                    >
                      <X size={12} />
                      停止服务
                    </button>
                  </>
                )}
                
                {cpolarStatus === 'not-installed' && (
                  <button
                    onClick={handleInstallCpolar}
                    disabled={installingCpolar}
                    className="col-span-2 py-2 bg-amber-600 hover:bg-amber-500 disabled:bg-slate-700 disabled:cursor-not-allowed text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1"
                  >
                    {installingCpolar ? (
                      <>
                        <RefreshCw size={12} className="animate-spin" />
                        安装中...
                      </>
                    ) : (
                      <>
                        <Download size={12} />
                        安装 cpolar 内网穿透
                      </>
                    )}
                  </button>
                )}
              </div>

              {/* Deployment Output */}
              {deployOutput && (
                <div className="p-3 bg-black/30 rounded-xl text-xs text-slate-300 font-mono max-h-32 overflow-y-auto">
                  {deployOutput}
                </div>
              )}

              {/* Share Info */}
              {nekoStatus === 'running' && (
                <div className="p-3 bg-black/30 rounded-xl space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-slate-400">本地访问地址</span>
                    <span className="text-[10px] font-mono text-emerald-400">http://localhost:{config.customPort}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-slate-400">访问密码</span>
                    <span className="text-[10px] font-mono text-white">{config.password}</span>
                  </div>
                  {cpolarPublicUrl && (
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-slate-400">公网访问地址</span>
                      <span className="text-[10px] font-mono text-indigo-400">{cpolarPublicUrl}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* COLUMN 2: TABBED CONFIG GENERATOR (lg:col-span-5) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden flex flex-col h-full min-h-[500px]">
              
              {/* Tab Selector */}
              <div className="bg-slate-900 p-2 flex border-b border-slate-800 gap-1">
                <button
                  onClick={() => setActiveTab('docker')}
                  className={`flex-1 py-2 text-center rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                    activeTab === 'docker' 
                      ? 'bg-slate-800 text-white shadow' 
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                  }`}
                >
                  <Layers size={14} />
                  docker-compose.yml
                </button>
                <button
                  onClick={() => setActiveTab('script')}
                  className={`flex-1 py-2 text-center rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                    activeTab === 'script' 
                      ? 'bg-slate-800 text-white shadow' 
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                  }`}
                >
                  <Terminal size={14} />
                  一键穿透启动脚本
                </button>
                <button
                  onClick={() => setActiveTab('electron')}
                  className={`flex-1 py-2 text-center rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                    activeTab === 'electron' 
                      ? 'bg-slate-800 text-white shadow' 
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                  }`}
                >
                  <Laptop size={14} />
                  桌面客户端 GUI
                </button>
                <button
                  onClick={() => setActiveTab('guide')}
                  className={`flex-1 py-2 text-center rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                    activeTab === 'guide' 
                      ? 'bg-slate-800 text-white shadow' 
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                  }`}
                >
                  <BookOpen size={14} />
                  零门槛打包指南
                </button>
              </div>

              {/* Code Display Sandbox Area */}
              <div className="flex-1 p-5 flex flex-col relative bg-slate-950">
                
                {/* Copy helper floating */}
                <div className="absolute right-4 top-4 z-10 flex gap-2">
                  <button
                    onClick={() => {
                      const text = 
                        activeTab === 'docker' ? generated.dockerCompose :
                        activeTab === 'script' ? generated.launchScript :
                        activeTab === 'electron' ? generated.electronMain : generated.readme;
                      copyToClipboard(text, activeTab);
                    }}
                    className="p-1.5 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 hover:text-white rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors"
                  >
                    {copiedField === activeTab ? (
                      <>
                        <Check size={13} className="text-emerald-400" />
                        <span className="text-emerald-400">已复制!</span>
                      </>
                    ) : (
                      <>
                        <Copy size={13} />
                        <span>复制配置</span>
                      </>
                    )}
                  </button>
                </div>

                {/* File Contents display */}
                <div className="flex-1 font-mono text-xs overflow-y-auto leading-relaxed text-slate-300 select-all pr-2 max-h-[460px]">
                  {activeTab === 'docker' && (
                    <pre className="bg-transparent whitespace-pre-wrap">{generated.dockerCompose}</pre>
                  )}
                  {activeTab === 'script' && (
                    <pre className="bg-transparent whitespace-pre-wrap">{generated.launchScript}</pre>
                  )}
                  {activeTab === 'electron' && (
                    <pre className="bg-transparent whitespace-pre-wrap">{generated.electronMain}</pre>
                  )}
                  {activeTab === 'guide' && (
                    <pre className="bg-transparent whitespace-pre-wrap">{generated.readme}</pre>
                  )}
                </div>

                {/* Live Output Header Tag */}
                <div className="border-t border-slate-900 pt-3 mt-3 flex items-center justify-between text-[11px] text-slate-500">
                  <span className="flex items-center gap-1 font-mono">
                    <span className="w-2 h-2 bg-indigo-500 rounded-full animate-ping"></span>
                    AUTO-COMPILED: CONFIG OK
                  </span>
                  <span>编码格式: UTF-8</span>
                </div>
              </div>
            </div>
          </div>

          {/* COLUMN 3: AI DEPLOYMENT EXPERT CHAT BOT (lg:col-span-3) */}
          <div className="lg:col-span-3 space-y-6">
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 flex flex-col h-full min-h-[500px]">
              
              {/* Box header */}
              <div className="border-b border-slate-800 pb-3 mb-3">
                <h4 className="font-bold text-xs text-slate-200 flex items-center gap-1.5 uppercase tracking-wider">
                  <Sparkles size={14} className="text-indigo-400" />
                  AI 部署方案定制专家
                </h4>
                <p className="text-[10px] text-slate-500 mt-0.5">输入特定需求让大模型为您自动调整脚本</p>
              </div>

              {/* Message scroll log */}
              <div className="flex-1 overflow-y-auto space-y-3 pr-1 text-xs max-h-[340px] min-h-[250px]">
                {messages.map((msg) => (
                  <div key={msg.id} className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
                    <span className="text-[9px] text-slate-500 mb-0.5 font-mono">
                      {msg.sender === 'user' ? 'YOU' : 'AI CONSULTANT'}
                    </span>
                    <div className={`p-3 rounded-2xl max-w-[90%] leading-relaxed ${
                      msg.sender === 'user' 
                        ? 'bg-indigo-600 text-white rounded-tr-none' 
                        : 'bg-slate-900 text-slate-300 border border-slate-800 rounded-tl-none'
                    }`}>
                      {msg.text}
                    </div>
                  </div>
                ))}

                {isChatLoading && (
                  <div className="flex flex-col items-start">
                    <span className="text-[9px] text-slate-500 mb-0.5 font-mono">AI CONSULTANT</span>
                    <div className="p-3 bg-slate-900 text-indigo-300 border border-slate-800 rounded-2xl rounded-tl-none flex items-center gap-2">
                      <RefreshCw size={12} className="animate-spin" />
                      正在重新计算方案拓扑结构并生成脚本...
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Send message form */}
              <form onSubmit={handleChatSubmit} className="mt-4 pt-3 border-t border-slate-900 flex gap-2">
                <input
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  placeholder="定制需求，例如: 在 WSL2 中部署..."
                  disabled={isChatLoading}
                  className="flex-1 bg-slate-900 border border-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded-xl px-3 py-2 text-xs text-slate-200 placeholder:text-slate-600"
                />
                <button
                  type="submit"
                  disabled={isChatLoading || !inputMessage.trim()}
                  className="p-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white rounded-xl flex items-center justify-center transition-colors"
                >
                  <Send size={14} />
                </button>
              </form>
            </div>
          </div>
        </section>

        {/* SECTION C: NO-CODE COMPREHENSIVE ROADMAP (ANSWERING USER INTENT DIRECTLY) */}
        <section className="bg-slate-950 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
          <div className="border-b border-slate-800 pb-4">
            <h3 className="font-bold text-base text-white flex items-center gap-2">
              <Laptop size={18} className="text-indigo-400" />
              🚀 桌面程序免安装化技术原理解析
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              如何达到 ToDesk 一样的“一键启动、生成链接”以及“输入验证码连接”体验
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            <div className="p-5 bg-slate-900/50 border border-slate-800 rounded-xl space-y-3">
              <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center font-bold text-xs font-mono">
                01
              </div>
              <h4 className="font-bold text-sm text-slate-200">极简连接器：前端 Web 渲染壳</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                将 Electron 中内置的浏览器视口（Webview/Iframe）封装。访客双击启动桌面端，在窗口中直接输入分享码，Electron 内部拼接对应的共享域名。完全避免了让非技术人员接触任何 URL 或命令行参数。
              </p>
            </div>

            <div className="p-5 bg-slate-900/50 border border-slate-800 rounded-xl space-y-3">
              <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center font-bold text-xs font-mono">
                02
              </div>
              <h4 className="font-bold text-sm text-slate-200">后台自守护进程：整合 Docker-Compose</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                控制端桌面程序在首次启动时，可以调用内置 of Node.js 脚本，在后台静默拉起 Docker 守护进程。所有的端口映射、EPR音视频网络通道均会在后台全自动绑定，不需要手动部署 docker-compose 文件。
              </p>
            </div>

            <div className="p-5 bg-slate-900/50 border border-slate-800 rounded-xl space-y-3">
              <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center font-bold text-xs font-mono">
                03
              </div>
              <h4 className="font-bold text-sm text-slate-200">云隧道接力：一键自动穿透</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                桌面程序中打包 cpolar 穿透程序的二进制文件。主程序成功拉起本地 Neko 虚拟浏览器后，即刻运行穿透命令，获取生成的 https 动态公网链接，自动上报给对方。这就达成了类似向日葵“一键穿透”的无感体验。
              </p>
            </div>

          </div>
        </section>

      </main>

      {/* Footer Info */}
      <footer className="border-t border-slate-800 bg-slate-950 py-8 text-center text-xs text-slate-500 mt-12">
        <p>© 2026 Moer-Link. Powered by Moer Jiaoyu & SiliconFlow.</p>
        <p className="mt-1 text-[11px] text-slate-600">
          基于隔离容器沙盒，100% 保护主机 cookie、会话安全。双向协作接力。
        </p>
      </footer>
    </div>
  );
}
