# 天择财经素养测评系统

## 🛠 技术栈
- Frontend: React + TypeScript + Vite + Ant Design + Zod
- Backend: FastAPI + SQLAlchemy + JWT
- Database: PostgreSQL 15

## 🚀 启动指南 (How to Run)
1. 确保 Docker Desktop 已启动。
2. 在根目录执行：`docker compose up --build`
3. 等待容器启动完成。

## 🔗 服务地址 (Services)
- Frontend: http://localhost:3000
- Backend Swagger: http://localhost:8000/docs
- Database: localhost:5432 (user: postgres / pass: postgres)

## 🧪 测试账号
- Admin: admin@tianze.com / 123456

---

## 🐳 Docker 镜像源配置 (Docker Registry Configuration)

### 推荐配置（基于实际项目验证）

#### 1. Docker 镜像源
使用官方 Docker Hub 镜像：
- `postgres:15-alpine`
- `python:3.11-slim`
- `node:20-alpine`

#### 2. npm 依赖源
前端 Dockerfile 中已使用淘宝镜像：
```dockerfile
RUN npm config set registry https://registry.npmmirror.com
```

#### 3. 前端构建加速规范
前端构建使用 `npm ci`，并要求提交 `package-lock.json` 锁文件。

### 使用建议
1. 优先使用官方镜像，保证稳定性。
2. 使用多阶段构建，缩小生产镜像体积。
3. 通过 `docker compose logs -f` 查看结构化后端日志。
4. 前端容器内通过 Node 服务托管静态资源，并将 `/api` 代理到 `backend` 服务名。
