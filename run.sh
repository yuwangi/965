#!/usr/bin/env bash
set -e

echo "🧹 停掉旧容器并重启"
docker compose down -v && docker compose up --build -d

echo "⏳ 等待数据库启动 (需要约 10-20 秒)..."
# Wait for MySQL to be ready (TCP check)
until docker exec shift-db mysqladmin ping -h 127.0.0.1 -u root -proot --silent; do
    echo "waiting for db..."
    sleep 2
done

# Extra wait for network propagation
sleep 5

echo "🌱 初始化数据库 (建表 & 填充数据)..."
docker exec shift-backend-fpm php /var/www/html/database/seed.php

echo "🚀 系统启动完成！请访问 http://localhost:3000"
