#!/bin/bash

# ジュニアエンジニアテストシステム - 開発環境起動スクリプト

set -e

echo "==================================="
echo "Junior Engineer Test System"
echo "Development Environment Setup"
echo "==================================="

# 色の定義
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# エラーハンドリング
error_exit() {
    echo -e "${RED}Error: $1${NC}" 1>&2
    exit 1
}

# Node.jsのバージョンチェック
echo -e "\n${YELLOW}Checking Node.js version...${NC}"
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    error_exit "Node.js 18 or higher is required. Current version: $(node -v)"
fi
echo -e "${GREEN}✓ Node.js version: $(node -v)${NC}"

# PostgreSQLのチェック
echo -e "\n${YELLOW}Checking PostgreSQL...${NC}"
if ! command -v psql &> /dev/null; then
    error_exit "PostgreSQL is not installed. Please install PostgreSQL first."
fi
echo -e "${GREEN}✓ PostgreSQL is installed${NC}"

# バックエンドのセットアップ
echo -e "\n${YELLOW}Setting up backend...${NC}"
cd backend

if [ ! -f ".env" ]; then
    echo "Creating .env file from .env.example..."
    cp .env.example .env
    echo -e "${YELLOW}⚠ Please edit backend/.env with your database credentials${NC}"
fi

if [ ! -d "node_modules" ]; then
    echo "Installing backend dependencies..."
    npm install || error_exit "Failed to install backend dependencies"
fi

echo -e "${GREEN}✓ Backend setup complete${NC}"

# データベースの初期化確認
echo -e "\n${YELLOW}Do you want to initialize the database? (y/n)${NC}"
read -r init_db
if [ "$init_db" = "y" ]; then
    echo "Initializing database..."
    npm run db:init || error_exit "Failed to initialize database"
    echo -e "${GREEN}✓ Database initialized${NC}"
fi

# フロントエンドのセットアップ
echo -e "\n${YELLOW}Setting up frontend...${NC}"
cd ../frontend

if [ ! -f ".env" ]; then
    echo "Creating .env file from .env.example..."
    cp .env.example .env
fi

if [ ! -d "node_modules" ]; then
    echo "Installing frontend dependencies..."
    npm install || error_exit "Failed to install frontend dependencies"
fi

echo -e "${GREEN}✓ Frontend setup complete${NC}"

cd ..

# 開発サーバーの起動
echo -e "\n${YELLOW}Starting development servers...${NC}"
echo -e "${YELLOW}Backend: http://localhost:3000${NC}"
echo -e "${YELLOW}Frontend: http://localhost:5173${NC}"
echo ""
echo "Press Ctrl+C to stop both servers"
echo ""

# tmuxまたはscreenが利用可能かチェック
if command -v tmux &> /dev/null; then
    echo "Starting servers in tmux session..."
    tmux new-session -d -s junior-test "cd backend && npm run dev"
    tmux split-window -h "cd frontend && npm run dev"
    tmux attach-session -t junior-test
elif command -v screen &> /dev/null; then
    echo "Starting servers in screen session..."
    screen -dmS backend bash -c "cd backend && npm run dev"
    screen -dmS frontend bash -c "cd frontend && npm run dev"
    echo "Servers started in background screens"
    echo "Use 'screen -r backend' or 'screen -r frontend' to attach"
else
    echo "tmux or screen not found. Starting in background..."
    cd backend
    npm run dev &
    BACKEND_PID=$!
    cd ../frontend
    npm run dev &
    FRONTEND_PID=$!

    # Ctrl+Cのトラップ
    trap "kill $BACKEND_PID $FRONTEND_PID; exit" INT

    wait
fi
