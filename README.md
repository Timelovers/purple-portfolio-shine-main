<p align="center">
  <a href="#english">English</a>
  &nbsp;·&nbsp;
  <a href="#中文">中文</a>
</p>

<h2 id="english">English</h2>

# Purple Portfolio Shine

**A bilingual, motion-rich developer portfolio — projects, writing, and a standalone cyberpunk bookmark archive in one polished SPA.**

**Live:** [lijiaxing.com.cn](https://lijiaxing.com.cn)

## Highlights

- 🌐 **EN / 中文** — Language toggle with consistent copy across the whole surface  
- ✨ **Motion & atmosphere** — Framer Motion sections and particle background without drowning content  
- 📑 **Projects + prompt vault** — Each project links to copy-ready prompt pages for AI-assisted workflows  
- 🔖 **Cyberpunk bookmark hub** — Static [`/cyberpunk-bookmarks.html`](https://lijiaxing.com.cn/cyberpunk-bookmarks.html) archive for fast link discovery  
- 📰 **Blog routes** — Dedicated pages for posts with React Router  

## Stack

**Core:** React 18 · TypeScript · Vite 5  

**UI:** Tailwind CSS · shadcn/ui (Radix primitives) · Lucide icons  

**Behavior:** Framer Motion · React Router · TanStack Query  

**Quality:** ESLint · PostCSS · Autoprefixer  

## Run locally

```bash
git clone https://github.com/Timelovers/purple-portfolio-shine-main.git
cd purple-portfolio-shine-main
npm install
npm run dev
```

Then open the URL Vite prints (default dev server settings are in `vite.config.ts`).

**Production build**

```bash
npm run build
npm run preview   # optional local preview of dist/
```

## Resume download lock

The public site never ships a plaintext resume PDF. Visitors open a verification-code modal, and the browser decrypts `public/resume.enc` with AES-256-GCM after PBKDF2-SHA256 key derivation. The default verification code is `202688`.

Keep the source PDF at `private/resume.pdf` (gitignored, never copy it into `public/`). After updating the PDF or changing the code:

```bash
# replace private/resume.pdf, then:
npm run encrypt-resume -- --passcode 202688

# or change the verification code:
npm run encrypt-resume -- --passcode YOUR_NEW_CODE
```

You can also set `RESUME_PASSCODE` instead of passing `--passcode`. Then rebuild and deploy `dist/` as usual.

## Contact & links

| | |
|---|---|
| **GitHub** | [github.com/Timelovers/purple-portfolio-shine-main](https://github.com/Timelovers/purple-portfolio-shine-main) |
| **Email** | [2822937768@qq.com](mailto:2822937768@qq.com?subject=Portfolio%20Contact) |
| **X** | [@cloudbit441506](https://x.com/cloudbit441506) |
| **Org** | [github.com/Timelovers](https://github.com/Timelovers) |

Made with 💜 by **Timelovers**.

---

<h2 id="中文">中文</h2>

# Purple Portfolio Shine

**双语、重动效的开发者作品集站点 —— 项目展示、博客与独立的赛博朋克风书签库，一体化单页体验。**

**在线访问：** [lijiaxing.com.cn](https://lijiaxing.com.cn)

## 功能亮点

- 🌐 **中英切换** — 全站文案一套上下文统一切换  
- ✨ **动效与氛围** — Framer Motion 分区动效 + 粒子背景，突出内容不喧宾夺主  
- 📑 **项目与提示词** — 每个项目可跳转至可复制提示词页面，便于 AI 辅助工作流  
- 🔖 **赛博朋克书签页** — 独立静态页 [`/cyberpunk-bookmarks.html`](https://lijiaxing.com.cn/cyberpunk-bookmarks.html)，分类 / 搜索 / 外链一键打开  
- 📰 **博客路由** — React Router 独立文章页  

## 技术栈

**核心：** React 18 · TypeScript · Vite 5  

**界面：** Tailwind CSS · shadcn/ui（Radix）· Lucide  

**交互与数据：** Framer Motion · React Router · TanStack Query  

**工程：** ESLint · PostCSS · Autoprefixer  

## 本地运行

```bash
git clone https://github.com/Timelovers/purple-portfolio-shine-main.git
cd purple-portfolio-shine-main
npm install
npm run dev
```

浏览器打开终端输出的本地地址（具体端口见 `vite.config.ts`）。

**生产构建**

```bash
npm run build
npm run preview   # 可选：本地预览 dist
```

## 简历下载保护

站点不再公开明文简历 PDF。访客需在验证码弹窗中输入验证码，浏览器再用 PBKDF2-SHA256 派生密钥，并以 AES-256-GCM 解密 `public/resume.enc`。默认验证码为 `202688`。

请将源 PDF 放在 `private/resume.pdf`（已加入 gitignore，不要复制到 `public/`）。更新简历或更换验证码后执行：

```bash
# 替换 private/resume.pdf 后重新加密：
npm run encrypt-resume -- --passcode 202688

# 或更换验证码：
npm run encrypt-resume -- --passcode 新的验证码
```

也可以用环境变量 `RESUME_PASSCODE` 代替 `--passcode`。完成后照常构建并部署 `dist/`。

## 联系方式与仓库

| | |
|---|---|
| **GitHub** | [github.com/Timelovers/purple-portfolio-shine-main](https://github.com/Timelovers/purple-portfolio-shine-main) |
| **邮箱** | [2822937768@qq.com](mailto:2822937768@qq.com?subject=Portfolio%20Contact) |
| **X** | [@cloudbit441506](https://x.com/cloudbit441506) |
| **组织** | [github.com/Timelovers](https://github.com/Timelovers) |

Made with 💜 by **Timelovers**.
