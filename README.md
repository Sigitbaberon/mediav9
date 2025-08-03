# Raxnet Pro - Social Media Boost Platform

Raxnet Pro is a full-stack social media promotion platform where users can create tasks to boost engagement (likes, follows, views) and other users can complete those tasks to earn coins.

This project is built with a modern, serverless-first architecture, designed for easy deployment on Cloudflare Pages.

---

## 🚀 Tech Stack

- **Frontend:**
  - **Framework:** React 18
  - **Build Tool:** Vite
  - **Styling:** TailwindCSS
  - **Routing:** React Router
- **Backend:**
  - **Platform:** Cloudflare Pages Functions
  - **Architecture:** Serverless API
- **Authentication:**
  - **Method:** JWT (Unsecured demo) stored in an `HttpOnly` cookie.
- **Database:**
  - **Type:** In-memory simulation (to be replaced by Cloudflare D1).

---

## 📁 Project Structure

```
.
├── functions/
│   └── api/
│       └── [[path]].ts  # The entire serverless backend API
├── public/
│   └── favicon.ico
├── src/
│   ├── components/      # Reusable React components (Navbar, Views)
│   ├── contexts/        # AuthContext for global state
│   ├── hooks/           # Custom hooks (useAuth)
│   ├── services/        # API service (fetch calls to the backend)
│   ├── App.tsx          # Main app component with routing
│   ├── index.css        # TailwindCSS entry point
│   ├── index.tsx        # React entry point
│   └── types.ts         # Shared TypeScript types
├── .gitignore
├── index.html           # Main HTML file
├── package.json         # Project dependencies and scripts
├── postcss.config.js    # PostCSS configuration
├── tailwind.config.js   # TailwindCSS configuration
├── tsconfig.json        # TypeScript configuration
└── vite.config.ts       # Vite configuration
```

---

## 部署到 Cloudflare Pages（仪表盘指南）

本指南将引导您通过 Cloudflare 网页仪表盘（无需命令行）部署此应用程序。

### 先决条件

1.  **GitHub 账户**：您的代码需要托管在 GitHub 仓库中。
2.  **Cloudflare 账户**：您需要一个免费的 Cloudflare 账户。
3.  **推送代码**：确保此项目的所有文件都已推送到您的 GitHub 仓库。

### 部署步骤

1.  **登录 Cloudflare**
    -   访问 [Cloudflare dashboard](https://dash.cloudflare.com/) 并登录。

2.  **导航到 Pages**
    -   在右侧边栏中，点击 **Workers & Pages**。
    -   点击 **Create application**，然后选择 **Pages** 选项卡，再点击 **Connect to Git**。

3.  **连接到您的 GitHub 仓库**
    -   选择您的 GitHub 账户并选择包含此项目代码的仓库。
    -   点击 **Begin setup**。

4.  **配置构建设置**
    -   这是最重要的一步。Cloudflare 会尝试猜测您的设置，但请确保它们与以下内容匹配：
        -   **Project name**：为您项目命名（例如 `raxnet-pro`）。
        -   **Production branch**：选择您的主分支（通常是 `main` 或 `master`）。
        -   **Framework preset**：选择 **Vite**。
        -   **Build command**：Cloudflare 应该会自动填充为 `npm run build` 或 `vite build`。这是正确的。
        -   **Build output directory**：Cloudflare 应该会自动填充为 `dist`。这是正确的。
        -   **Root directory**：**留空**。因为您的 `package.json` 文件位于仓库的根目录。
        -   **Environment Variables**：对于此演示，不需要环境变量。在真实应用中，您可以在这里安全地添加 `JWT_SECRET`。

5.  **保存并部署**
    -   点击 **Save and Deploy** 按钮。
    -   Cloudflare 将开始构建和部署您的应用程序。这个过程包括：
        1.  安装 `npm` 依赖项。
        2.  使用 Vite 构建前端 React 应用。
        3.  自动识别 `functions` 目录并将其部署为您的后端 API。
    -   部署完成后，您将获得一个唯一的 `.pages.dev` 网址，您的应用程序将在此处上线！
