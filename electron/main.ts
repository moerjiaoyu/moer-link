import { app, BrowserWindow, ipcMain } from 'electron';
import path from 'path';
import { exec } from 'child_process';
import fs from 'fs';

let mainWindow: BrowserWindow | null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    title: 'Moer-Link',
    resizable: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      preload: path.join(__dirname, 'preload.js'),
    },
    icon: path.join(app.getAppPath(), 'assets/icon.png'),
  });

  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:3000');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(app.getAppPath(), 'dist/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

const DOCKER_PATHS = [
  '/Applications/Docker.app/Contents/Resources/bin/docker',
  '/usr/local/bin/docker',
  '/opt/homebrew/bin/docker',
  '/usr/bin/docker',
];

function findDocker(): string | null {
  for (const dockerPath of DOCKER_PATHS) {
    try {
      if (fs.existsSync(dockerPath)) {
        return dockerPath;
      }
    } catch (e) {
      console.log('Check path failed:', dockerPath, e);
    }
  }
  return null;
}

async function executeCommand(cmd: string, timeout: number = 5000): Promise<{ stdout: string; stderr: string; error: Error | null }> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      resolve({ stdout: '', stderr: 'Command timeout', error: new Error('Timeout') });
    }, timeout);

    exec(cmd, (error, stdout, stderr) => {
      clearTimeout(timer);
      resolve({ stdout, stderr, error });
    });
  });
}

ipcMain.handle('check-docker', async () => {
  return new Promise(async (resolve) => {
    let foundDockerPath: string | null = null;
    let dockerVersion: string | null = null;
    let isRunning = false;

    for (const dockerPath of DOCKER_PATHS) {
      try {
        if (fs.existsSync(dockerPath)) {
          foundDockerPath = dockerPath;
          break;
        }
      } catch (e) {
        console.log('Check path failed:', dockerPath, e);
      }
    }

    if (!foundDockerPath) {
      const whichResult = await executeCommand('which docker');
      if (whichResult.stdout.trim()) {
        foundDockerPath = whichResult.stdout.trim();
      }
    }

    if (!foundDockerPath) {
      const dockerInfoResult = await executeCommand('/Applications/Docker.app/Contents/Resources/bin/docker info 2>/dev/null');
      if (!dockerInfoResult.error) {
        foundDockerPath = '/Applications/Docker.app/Contents/Resources/bin/docker';
        isRunning = true;
        const versionResult = await executeCommand('/Applications/Docker.app/Contents/Resources/bin/docker --version');
        dockerVersion = versionResult.stdout.trim();
        resolve({
          installed: true,
          running: isRunning,
          version: dockerVersion,
          path: foundDockerPath,
        });
        return;
      }

      resolve({
        installed: false,
        running: false,
        version: null,
        path: null,
      });
      return;
    }

    const versionResult = await executeCommand(`${foundDockerPath} --version`);
    if (versionResult.error) {
      const altVersionResult = await executeCommand(`/Applications/Docker.app/Contents/Resources/bin/docker --version 2>/dev/null`);
      if (!altVersionResult.error) {
        foundDockerPath = '/Applications/Docker.app/Contents/Resources/bin/docker';
        dockerVersion = altVersionResult.stdout.trim();
      } else {
        resolve({
          installed: false,
          running: false,
          version: null,
          path: foundDockerPath,
        });
        return;
      }
    } else {
      dockerVersion = versionResult.stdout.trim();
    }

    const infoResult = await executeCommand(`${foundDockerPath} info`);
    isRunning = !infoResult.error;

    resolve({
      installed: true,
      running: isRunning,
      version: dockerVersion,
      path: foundDockerPath,
    });
  });
});

ipcMain.handle('check-cpolar', async () => {
  return new Promise(async (resolve) => {
    const paths = [
      '/usr/local/bin/cpolar', 
      '/usr/bin/cpolar', 
      `${app.getPath('userData')}/bin/cpolar`,
      './bin/cpolar',
    ];
    let foundPath: string | null = null;
    
    for (const p of paths) {
      try {
        if (fs.existsSync(p)) {
          foundPath = p;
          break;
        }
      } catch (e) {
        console.log('Check cpolar path failed:', p, e);
      }
    }

    if (!foundPath) {
      const whichResult = await executeCommand('which cpolar');
      if (whichResult.stdout.trim()) {
        foundPath = whichResult.stdout.trim();
      }
    }

    if (!foundPath) {
      resolve({
        installed: false,
        path: null,
        version: null,
      });
      return;
    }

    const versionResult = await executeCommand(`${foundPath} version`);
    resolve({
      installed: true,
      path: foundPath,
      version: versionResult.error ? null : versionResult.stdout.trim(),
    });
  });
});

ipcMain.handle('install-cpolar', async () => {
  return new Promise((resolve) => {
    const arch = process.arch === 'arm64' ? 'amd64' : 'amd64';
    const url = `https://www.cpolar.com/static/downloads/cpolar-stable-darwin-${arch}.zip`;
    
    exec(`curl -Lo /tmp/cpolar.zip ${url} 2>&1`, (curlError) => {
      if (curlError) {
        resolve({
          success: false,
          message: '下载失败',
        });
        return;
      }
      
      exec(`unzip -o /tmp/cpolar.zip -d /tmp 2>&1`, (unzipError) => {
        if (unzipError) {
          resolve({
            success: false,
            message: '解压失败',
          });
          return;
        }
        
        exec(`chmod +x /tmp/cpolar && cp /tmp/cpolar /usr/local/bin/cpolar 2>&1`, (cpError) => {
          if (!cpError) {
            exec('cpolar version', (verror, vstdout) => {
              resolve({
                success: true,
                version: verror ? null : vstdout.trim(),
                message: 'cpolar 安装成功',
              });
            });
          } else {
            exec(`mkdir -p ${app.getPath('userData')}/bin && cp /tmp/cpolar ${app.getPath('userData')}/bin/cpolar && chmod +x ${app.getPath('userData')}/bin/cpolar`, (fallbackError) => {
              if (!fallbackError) {
                resolve({
                  success: true,
                  message: 'cpolar 安装成功（安装到用户目录）',
                });
              } else {
                resolve({
                  success: false,
                  message: '安装失败，请手动安装',
                });
              }
            });
          }
        });
      });
    });
  });
});

async function getDockerPath(): Promise<string> {
  for (const dockerPath of DOCKER_PATHS) {
    try {
      if (fs.existsSync(dockerPath)) {
        return dockerPath;
      }
    } catch (e) {
      console.log('Check path failed:', dockerPath, e);
    }
  }
  
  const whichResult = await executeCommand('which docker');
  if (whichResult.stdout.trim()) {
    return whichResult.stdout.trim();
  }
  
  return '/Applications/Docker.app/Contents/Resources/bin/docker';
}

ipcMain.handle('start-neko', async (_event, config) => {
  return new Promise(async (resolve) => {
    const dockerComposeContent = `version: "3.8"
services:
  neko:
    image: m1k1o/neko:${config.browserType || 'chromium'}
    platform: linux/amd64
    restart: always
    ports:
      - "${config.port || '8080'}:8080"
      - "52000-52100:52000-52100/udp"
    environment:
      - NEKO_PASSWORD=${config.password || 'neko_password_123'}
      - NEKO_PASSWORD_ADMIN=${config.adminPassword || 'admin_secure_pass'}
      - NEKO_BIND=:8080
      - NEKO_EPR=:52000-52100
      - NEKO_ICELITE=true
    volumes:
      - neko-shared-downloads:/home/neko/Downloads
    shm_size: "2gb"
volumes:
  neko-shared-downloads:
    driver: local`;

    const userDataPath = app.getPath('userData');
    fs.writeFileSync(path.join(userDataPath, 'docker-compose.yml'), dockerComposeContent);

    const dockerPath = await getDockerPath();
    
    const result = await executeCommand(`${dockerPath} compose up -d`, 30000);
    if (!result.error) {
      resolve({
        success: true,
        message: 'Neko 容器启动成功',
        output: result.stdout,
      });
    } else {
      resolve({
        success: false,
        message: '容器启动失败',
        error: result.stderr || result.error.message,
      });
    }
  });
});

ipcMain.handle('stop-neko', async () => {
  return new Promise(async (resolve) => {
    const userDataPath = app.getPath('userData');
    const dockerPath = await getDockerPath();
    
    const result = await executeCommand(`${dockerPath} compose down`, 15000);
    if (!result.error) {
      resolve({
        success: true,
        message: 'Neko 容器已停止',
      });
    } else {
      resolve({
        success: false,
        message: result.stderr || result.error.message,
      });
    }
  });
});

ipcMain.handle('check-neko-status', async () => {
  return new Promise(async (resolve) => {
    const userDataPath = app.getPath('userData');
    const dockerPath = await getDockerPath();
    
    const result = await executeCommand(`${dockerPath} compose ps`, 10000);
    if (!result.error) {
      const isRunning = result.stdout.includes('Running') || result.stdout.includes('running');
      resolve({
        running: isRunning,
        output: result.stdout,
      });
    } else {
      resolve({
        running: false,
        error: result.stderr,
      });
    }
  });
});

ipcMain.handle('start-cpolar', async (_event, port) => {
  return new Promise((resolve) => {
    exec('mkdir -p ~/.cpolar', () => {
      const cpolarPaths = ['/usr/local/bin/cpolar', `${app.getPath('userData')}/bin/cpolar`, './bin/cpolar'];
      let cpolarPath = 'cpolar';
      
      for (const p of cpolarPaths) {
        if (fs.existsSync(p)) {
          cpolarPath = p;
          break;
        }
      }

      exec(`nohup ${cpolarPath} http ${port || '8080'} > /tmp/cpolar.log 2>&1 &`, (error) => {
        if (!error) {
          setTimeout(() => {
            exec('curl -s http://localhost:4040/api/tunnels', (curlError, stdout) => {
              if (!curlError && stdout) {
                try {
                  const tunnels = JSON.parse(stdout);
                  resolve({
                    success: true,
                    message: 'cpolar 隧道启动成功',
                    tunnels: tunnels.tunnels || [],
                  });
                } catch {
                  resolve({
                    success: true,
                    message: 'cpolar 隧道启动成功，请访问 http://localhost:9200 查看地址',
                    tunnels: [],
                  });
                }
              } else {
                resolve({
                  success: true,
                  message: 'cpolar 启动中，请稍后刷新',
                  tunnels: [],
                });
              }
            });
          }, 3000);
        } else {
          resolve({
            success: false,
            message: 'cpolar 启动失败',
          });
        }
      });
    });
  });
});

ipcMain.handle('check-cpolar-status', async () => {
  return new Promise((resolve) => {
    exec('curl -s http://localhost:4040/api/tunnels', (error, stdout) => {
      if (!error && stdout) {
        try {
          const tunnels = JSON.parse(stdout);
          resolve({
            running: true,
            tunnels: tunnels.tunnels || [],
          });
        } catch {
          resolve({
            running: false,
          });
        }
      } else {
        resolve({
          running: false,
        });
      }
    });
  });
});

ipcMain.handle('stop-cpolar', async () => {
  return new Promise((resolve) => {
    exec('pkill -f cpolar', (error) => {
      if (!error) {
        resolve({
          success: true,
          message: 'cpolar 已停止',
        });
      } else {
        resolve({
          success: false,
          message: '停止失败',
        });
      }
    });
  });
});

ipcMain.handle('open-url', async (_event, url) => {
  return new Promise((resolve) => {
    exec(`open "${url}"`, (error) => {
      resolve({ success: !error });
    });
  });
});

ipcMain.handle('open-docker-desktop', async () => {
  return new Promise((resolve) => {
    exec('open -a Docker', (error) => {
      resolve({ success: !error });
    });
  });
});

ipcMain.handle('get-system-info', async () => {
  return new Promise((resolve) => {
    resolve({
      platform: process.platform,
      arch: process.arch,
      userData: app.getPath('userData'),
    });
  });
});
