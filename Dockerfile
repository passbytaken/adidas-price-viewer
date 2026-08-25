# 使用官方 Node.js 镜像
FROM node:20-alpine

# 设置工作目录
WORKDIR /app

# 复制 package.json 和 package-lock.json（如果有）
COPY package*.json ./

# 安装依赖（生产环境）
RUN npm install --production

# 复制项目所有文件
COPY . .

# 暴露端口（与 server.js 中的 PORT 一致，默认 3000）
EXPOSE 3000

# 启动应用
CMD ["npm", "start"]
