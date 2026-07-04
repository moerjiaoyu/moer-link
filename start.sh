#!/bin/bash
# Moer-Link 虚拟浏览器一键共享启动器 (Linux/macOS)

PASSWORD="neko_password_123"
ADMIN_PASSWORD="admin_secure_pass"
PORT="8080"
TUNNEL_TYPE="cpolar"

# 检测系统架构
ARCH=$(uname -m)
echo "==================================================="
echo "           Moer-Link 虚拟浏览器一键共享启动器"
echo "           系统架构: $ARCH"
echo "==================================================="

# 1. 检查 Docker
echo ""
echo "[1/4] 正在检查 Docker 运行状态..."
if ! command -v docker &> /dev/null; then
    echo "[ERROR] 未检测到 Docker，请先安装 Docker:"
    echo "        macOS: 安装 Docker Desktop https://www.docker.com/products/docker-desktop/"
    echo "        Linux: curl -fsSL https://get.docker.com | sh"
    exit 1
fi

if ! docker info &> /dev/null; then
    echo "[ERROR] Docker 服务未启动，请先启动 Docker Desktop 或运行: sudo systemctl start docker"
    exit 1
fi
echo "[OK] Docker 运行正常"

# 2. 检查 Rosetta（仅 macOS ARM64）
if [ "$ARCH" = "arm64" ] && [ "$(uname)" = "Darwin" ]; then
    echo ""
    echo "[!] 检测到 macOS ARM64 (M1/M2/M3)，需要启用 Rosetta 模拟 x86_64"
    if ! softwareupdate --list-rosetta &> /dev/null; then
        echo "[!] 正在安装 Rosetta 2..."
        softwareupdate --install-rosetta --agree-to-license
        if [ $? -eq 0 ]; then
            echo "[OK] Rosetta 2 安装成功"
        else
            echo "[WARN] Rosetta 安装失败，请手动安装后重试"
        fi
    else
        echo "[OK] Rosetta 2 已安装"
    fi
fi

# 3. 启动 Docker 容器
echo ""
echo "[2/4] 启动 Neko 虚拟浏览器容器 (端口: $PORT)..."
docker compose up -d

if [ $? -eq 0 ]; then
    echo "[OK] 容器启动成功"
else
    echo "[ERROR] 容器启动失败，请检查以下事项:"
    echo "        1. 确保 docker-compose.yml 文件存在"
    echo "        2. 检查网络连接是否正常"
    echo "        3. 尝试手动执行: docker compose pull"
    exit 1
fi

# 等待容器启动
echo ""
echo "[!] 等待容器启动..."
sleep 5

# 检查容器状态
CONTAINER_STATUS=$(docker compose ps -q neko)
if [ -n "$CONTAINER_STATUS" ]; then
    echo "[OK] 容器运行中"
else
    echo "[ERROR] 容器未启动，请查看日志: docker compose logs neko"
    exit 1
fi

# 4. 检查并安装 cpolar
echo ""
echo "[3/4] 正在配置内网穿透工具..."
if ! command -v cpolar &> /dev/null; then
    echo "[!] cpolar 未安装，正在自动安装..."
    if [ "$(uname)" = "Darwin" ]; then
        # macOS
        if [ "$ARCH" = "arm64" ]; then
            curl -Lo cpolar.zip https://www.cpolar.com/static/downloads/cpolar-stable-darwin-arm64.zip
        else
            curl -Lo cpolar.zip https://www.cpolar.com/static/downloads/cpolar-stable-darwin-amd64.zip
        fi
        unzip -o cpolar.zip
        chmod +x cpolar
        sudo mv cpolar /usr/local/bin/
        rm cpolar.zip
    else
        # Linux
        if [ "$ARCH" = "aarch64" ]; then
            curl -Lo cpolar.tar.gz https://www.cpolar.com/static/downloads/cpolar-stable-linux-arm64.tar.gz
        else
            curl -Lo cpolar.tar.gz https://www.cpolar.com/static/downloads/cpolar-stable-linux-amd64.tar.gz
        fi
        tar -xzf cpolar.tar.gz
        chmod +x cpolar
        sudo mv cpolar /usr/local/bin/
        rm cpolar.tar.gz
    fi
    
    if command -v cpolar &> /dev/null; then
        echo "[OK] cpolar 安装成功"
    else
        echo "[ERROR] cpolar 安装失败，请手动安装: https://www.cpolar.com/download"
        exit 1
    fi
else
    echo "[OK] cpolar 已安装"
fi

# 5. 启动 cpolar 隧道
echo ""
echo "[4/4] 启动 cpolar 隧道指向本地端口 $PORT..."
echo "[!] 请在浏览器中打开 http://localhost:9200 登录并配置 cpolar 账号"
echo "[!] 登录后隧道将自动生成公网地址"

if [ "$(uname)" = "Darwin" ]; then
    open http://localhost:9200
fi

# 后台启动 cpolar
nohup cpolar http $PORT > /tmp/cpolar.log 2>&1 &
sleep 2

echo ""
echo "==================================================="
echo "              部署完毕！分享给好友连接"
echo "==================================================="
echo "访问密码(Guest): $PASSWORD"
echo "管理员密码(Admin): $ADMIN_PASSWORD"
echo "本地访问: http://localhost:$PORT"
echo "公网访问: 登录 cpolar 后查看隧道地址"
echo "cpolar 日志: /tmp/cpolar.log"
echo "停止服务: docker compose down"
echo "==================================================="
