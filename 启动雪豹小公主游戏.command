#!/bin/bash
cd "$(dirname "$0")"
IP=$(ipconfig getifaddr en0 2>/dev/null || ipconfig getifaddr en1 2>/dev/null || echo "192.168.1.146")
echo "=================================================="
echo "👑 《黑豹家族的雪豹小千金 · 星光衣橱》已启动！"
echo "💻 本机打开：http://localhost:5173"
echo "📱 iPad 打开：http://${IP}:5173"
echo "（保持此窗口打开，iPad 就能一直玩哦！）"
echo "=================================================="
npm run dev -- --port 5173 --strictPort
