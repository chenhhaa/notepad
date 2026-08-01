# 网页小工具

基于 [Vite](https://vite.dev/) 构建的网页小工具项目。

## 技术栈

- **构建工具**: Vite
- **前端**: HTML + CSS + JavaScript（原生）

## 开发

```bash
# 启动开发服务器（支持热更新）
npm run dev

# 构建生产版本
npm run build

# 预览生产版本
npm run preview
```

## 项目结构

```
├── index.html          # 主页面
├── src/
│   ├── main.js         # JavaScript 入口
│   ├── style.css       # 样式文件
│   └── assets/         # 静态资源（图片等）
├── public/             # 公共静态文件
│   └── favicon.svg     # 网站图标
├── package.json        # 项目配置
└── vite.config.js      # Vite 配置（自动生成）
```

## 部署

本项目可以部署到任何静态网站托管服务，推荐：

- [Vercel](https://vercel.com/) — 免费，自动部署
- [GitHub Pages](https://pages.github.com/) — 免费，和 Git 无缝集成

部署命令：`npm run build`，然后将 `dist/` 目录上传即可。
