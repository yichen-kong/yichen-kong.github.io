# 孔一宸 · Yichen Kong

个人学术主页，包含探空项目、受邀演讲、试飞记录与青海摄影。GitHub Pages 从 `public/` 发布。

## 开发

使用 Node.js 22 或更高版本。在仓库根目录运行以下命令。

```sh
npm run build
npm test
node scripts/check.mjs public
npm run dev
```

本地预览地址为 [localhost:8090](http://127.0.0.1:8090/)。生成器同时更新根目录的 HTML 和本地发布目录。提交源码及生成的 HTML，推送到 main 后由 GitHub Actions 构建和部署。

## 目录

| 路径 | 内容 |
| --- | --- |
| content/site.mjs | 项目、奖项与中英文文案 |
| content/gallery.json | 图册、图片尺寸和来源记录 |
| scripts/build.mjs | 页面模板、功能入口与发布清单 |
| css/site.css | 深色主题、响应式排版和动效 |
| js/site.js | 语言偏好、导航和滚动交互 |
| js/earth.js | 地球、太阳位置和地形渲染 |
| js/gallery.js | 照片放大和全景浏览 |
| assets/events/wla-2026 | 受邀演讲照片 |
| assets/earth | 自托管地理数据与来源说明 |
| calculator | 可独立发布的探空计算器 |
| scripts/calculator.jsx | 计算器 React 源码 |
| tests | 地理计算与页面回归测试 |

## 发布与隐私

- 浏览器优先使用已保存的语言，其次使用系统语言。页面声明 noindex，允许爬虫读取该指令。
- 中英文简历可公开查看和下载。研究报告和试飞计划通过邮件索取。请勿将私密文件、备份或密钥加入仓库。
- 公开讨论来自 GitHub Discussions。发布工作流同步讨论快照，留言需登录 GitHub。
- 地理数据来源与适用范围见 [地理数据说明](assets/earth/README.md)。原始影像保留在发布目录之外，WLA 照片使用原文件。讨论封面从合影原件生成 900、1600、2400 像素宽的 WebP，浏览器按需选择。
