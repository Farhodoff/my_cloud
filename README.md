### 🛠️ Tech Stack

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Lucide](https://img.shields.io/badge/Lucide-black?style=for-the-badge&logo=lucide&logoColor=white)
![SheetJS](https://img.shields.io/badge/SheetJS-00A15C?style=for-the-badge&logo=sheetjs&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)

# My Cloud - Personal Cloud Storage ☁️🔐

**My Cloud** is a modern, secure, and "Hacker Themed" personal cloud storage application built with **React** and **Supabase**. It allows users to store, organize, and manage their files with a sleek, cyber-security inspired interface.

## 🚀 Features

-   **Cyberpunk / Hacker UI**: A distinct black and neon-green aesthetic with matrix-style animations and glassmorphism effects.
-   **Security First**: Protected routes and Row Level Security (RLS) via Supabase ensure data privacy.
-   **File Management**: Upload, download, and delete files securely.
-   **Categorization**: Organize files into custom categories (systems).
-   **Storage Quotas**:
    -   **Standard Users**: Limited to **5 MB** storage (Simulated free tier).
    -   **Super User**: **Unlimited** storage access for `fsoyilov@gmail.com`.
-   **Admin Panel**: Exclusive dashboard for the Super User to view and manage all registered users.
-   **Responsive Design**: Fully functional on desktop and mobile devices.

## 🛠️ Tech Stack

-   **Frontend**: React (Vite), Tailwind CSS (v4)
-   **Backend**: Supabase (Auth, Database, Storage)
-   **Icons**: Lucide React
-   **Font**: Quicksand

## ⚙️ Installation & Setup

1.  **Clone the repository**
    ```bash
    git clone https://github.com/your-username/my-cloud.git
    cd my-cloud
    ```

2.  **Install Dependencies**
    ```bash
    npm install
    ```

3.  **Environment Setup**
    Create a `.env` file in the root directory and add your Supabase credentials:
    ```env
    VITE_SUPABASE_URL=your_supabase_project_url
    VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
    ```

4.  **Database Setup**
    Run the SQL scripts provided in `DATABASE_SETUP_UZ.md` in your Supabase SQL Editor to set up:
    -   `categories` and `files` tables.
    -   `profiles` table (for Admin features).
    -   Storage buckets and RLS policies.

5.  **Run the App**
    ```bash
    npm run dev
    ```

## 👤 Admin Access

To access the **Super User** features (Unlimited Storage & Admin Panel):
1.  Register with the email: `fsoyilov@gmail.com`
2.  Once logged in, you will see the **ADMIN PANEL** button in the sidebar and have no storage restrictions.

## 📄 License

This project is for educational purposes. Feel free to fork and modify!

---
*Developed by Farhod Soyilov*
