# 排班管理系统 (Shift Management System)

一个基于 Docker 的现代化排班管理系统，支持用户管理、智能排班、休息配额管理和钉钉通知集成。

![System Status](https://img.shields.io/badge/status-operational-success)
![Docker](https://img.shields.io/badge/docker-ready-blue)
![License](https://img.shields.io/badge/license-MIT-green)

---

## 📋 功能特性

### 核心功能
- ✅ **用户管理**: 多角色权限控制 (管理员/普通员工)
- ✅ **排班调度**: 可视化月度排班表，支持早班/晚班/休息
- ✅ **休息配额**: 月度休息天数限制和统计
- ✅ **通知系统**: 钉钉机器人集成，自动推送通知
- ✅ **数据统计**: 每日出勤概况和用户休息分析
- ✅ **系统配置**: 灵活的系统参数设置

### 技术亮点
- 🐳 **完全 Docker 化**: 一键启动，环境隔离
- 🎨 **现代化 UI**: Tailwind CSS + 响应式设计
- 🔒 **安全认证**: 密码哈希 + Session 管理
- 🚀 **高性能**: Alpine Linux + 多阶段构建
- 🌏 **国内优化**: 华为云/阿里云镜像加速

---

## 🚀 快速开始

### 前置要求
- Docker Desktop (版本 20.10+)
- Docker Compose (版本 2.0+)

### 一键启动

```bash

# 1. 启动所有服务
docker compose up -d

# 2. 初始化数据库
docker exec shift-backend-fpm php /var/www/html/database/seed.php

# 3. 访问应用
# 前端: http://localhost:3000
# 后端API: http://localhost:8000/api
```

### 默认账号
```
用户名: admin
密码: admin123
```

---

## 📂 项目结构

```
965/
├── backend/                 # PHP后端
│   ├── config/             # 配置文件
│   ├── database/           # 数据库脚本
│   ├── public/             # 入口文件
│   ├── src/
│   │   ├── Controllers/    # 业务控制器
│   │   ├── Middleware/     # 认证中间件
│   │   └── Services/       # 钉钉服务
│   └── Dockerfile          # 后端镜像
├── frontend/               # React前端
│   ├── src/
│   │   ├── components/     # UI组件
│   │   ├── pages/          # 页面
│   │   ├── context/        # 状态管理
│   │   └── services/       # API客户端
│   └── Dockerfile          # 前端镜像
└── docker-compose.yml      # 服务编排
```

---

## 🛠️ 技术栈

| 类别 | 技术 |
|------|------|
| **前端** | React 18 + TypeScript + Vite |
| **样式** | Tailwind CSS 3.4 |
| **后端** | PHP 8.2 FPM + Nginx |
| **数据库** | MySQL 8.0 |
| **容器化** | Docker + Docker Compose |
| **图标** | Lucide React |

---

## 🎯 核心API

### 认证
- `POST /api/login` - 用户登录
- `POST /api/logout` - 退出登录
- `GET /api/auth/check` - 检查登录状态

### 用户管理
- `GET /api/users` - 获取用户列表
- `POST /api/users` - 创建用户 (管理员)
- `PUT /api/users/{id}` - 更新用户
- `DELETE /api/users/{id}` - 删除用户 (管理员)

### 排班管理
- `GET /api/shifts` - 获取排班表
- `POST /api/shifts` - 保存排班 (管理员)
- `GET /api/shifts/stats` - 出勤统计
- `GET /api/shifts/limits` - 获取休息配额

### 通知管理
- `GET /api/notifications` - 获取通知列表
- `POST /api/notifications/{id}/publish` - 发布通知至钉钉

### 系统配置
- `GET /api/config` - 获取系统配置
- `POST /api/config` - 更新系统配置 (管理员)

---

## 🎨 UI 预览

### 主要页面
- **登录页面**: 现代化玻璃态设计
- **仪表盘**: 当日出勤数据可视化
- **排班表**: 交互式月度日历网格
- **用户管理**: 搜索、过滤、编辑
- **通知中心**: 钉钉消息推送
- **系统设置**: Webhook 配置

### 设计语言
- 圆角卡片 (3xl)
- 柔和阴影
- 渐变色标识 (早班黄/晚班蓝/休息绿)
- 悬停交互动画
- 响应式布局

---

## 🔧 开发指南

### 本地开发

#### 后端开发
```bash
# 进入后端容器
docker exec -it shift-backend-fpm sh

# 查看日志
docker logs shift-backend-server -f
```

#### 前端开发
```bash
# 安装依赖
cd frontend && npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build
```

### 数据库管理
```bash
# 连接MySQL
docker exec -it shift-db mysql -u root -p
# 密码: root

# 查看表
USE shift_db;
SHOW TABLES;
```

---

## 📊 Docker 服务

| 服务名 | 容器名 | 端口 | 说明 |
|--------|--------|------|------|
| frontend | shift-frontend | 3000 | React应用 |
| backend-server | shift-backend-server | 8000 | Nginx反向代理 |
| backend-fpm | shift-backend-fpm | 9000 | PHP-FPM |
| db | shift-db | 3306 | MySQL数据库 |

---

## 🧪 测试

### 健康检查
```bash
# 检查所有容器状态
docker compose ps

# 测试前端
curl -I http://localhost:3000

# 测试后端API
curl -I http://localhost:8000/api/auth/check

# 测试登录
curl -X POST -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}' \
  http://localhost:8000/api/login
```

---

## 🐛 故障排除

### 容器未启动
```bash
# 查看容器状态
docker compose ps

# 重启所有服务
docker compose restart

# 查看错误日志
docker compose logs
```

### 数据库连接失败
```bash
# 检查MySQL容器
docker exec shift-db mysqladmin -u root -proot ping

# 重新初始化
docker exec shift-backend-fpm php /var/www/html/database/seed.php
```

### 前端API请求失败
- 确认 `VITE_API_URL` 环境变量设置为 `http://localhost:8000`
- 检查CORS配置是否正确

---

## 📝 环境变量

### Backend (.env或Docker环境)
```bash
DB_HOST=db
DB_NAME=shift_db
DB_USER=user
DB_PASSWORD=password
```

### Frontend (.env)
```bash
VITE_API_URL=http://localhost:8000
```

---

## 🔐 安全建议

### 生产环境部署
1. **修改默认密码**: 更改 `admin` 账号密码
2. **数据库密码**: 修改 `docker-compose.yml` 中的数据库密码
3. **HTTPS**: 配置SSL证书
4. **防火墙**: 限制端口访问
5. **备份**: 定期备份 MySQL 数据卷

---

## 📄 许可证

MIT License

---

## 💬 联系方式

- **项目路径**: `/Users/yuwangi/Documents/www/test/longmao/965`
- **文档**: 查看 `walkthrough.md` 了解详细功能说明
- **检查清单**: 参考 `checklist.md` 进行质量验证

---

**最后更新**: 2026-02-13  
**版本**: 1.0.0
