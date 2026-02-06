# 项目管理与维护指南

本文档介绍了如何管理、维护和备份 TPS 监控工具代码及数据。

## 1. 目录结构说明

```
tps/
├── index.js           # [核心] 后端服务逻辑 (爬虫、日志、截图)
├── public/
│   ├── index.html     # [核心] 前端展示页面
│   └── chart.js       # [依赖] 本地化的图表库
├── logs/              # [数据] 存放每日的 TPS 详细日志 (.txt)
├── stats/             # [数据] 存放每日的统计数据 (.txt)
├── screenshots/       # [数据] 存放每日的自动截图 (.png)
├── node_modules/      # [依赖] 项目依赖库 (不要手动修改)
├── package.json       # [配置] 项目配置与依赖列表
└── .gitignore         # [配置] Git 忽略文件配置
```

## 2. 进程管理 (如何让它一直运行)

目前我们使用 `node index.js` 启动，关闭终端窗口服务就会停止。
为了让服务在后台长期运行，建议使用 **PM2** 管理工具。

### 安装 PM2
```bash
npm install -g pm2
```

### 启动服务
```bash
pm2 start index.js --name "tps-monitor"
```

### 常用命令
- 查看状态: `pm2 status`
- 停止服务: `pm2 stop tps-monitor`
- 重启服务: `pm2 restart tps-monitor`
- 查看日志: `pm2 logs tps-monitor`

## 3. 数据维护

随着时间推移，日志和截图文件会越来越多，建议定期清理。

### 手动清理
可以直接删除 `logs/`, `stats/`, `screenshots/` 目录下过期的文件。

### 备份代码
如果您需要将代码移动到其他电脑：
1. 复制除了 `node_modules` 目录以外的所有文件。
2. 在新电脑上运行 `npm install` 重新安装依赖。
3. 运行 `node index.js` 启动。

## 4. 常见问题

- **端口被占用 (EADDRINUSE)**: 
  通常是因为之前的服务没关干净。
  解决方法：打开任务管理器，结束所有的 `node.exe` 进程，或者修改 `index.js` 中的 `PORT` 变量。

- **图表不显示**:
  确保 `public/chart.js` 文件存在，且浏览器没有报错。
