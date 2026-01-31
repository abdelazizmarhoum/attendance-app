# PresenTrack - Attendance Management System

**PresenTrack** is a modern, privacy-focused employee attendance management system. It operates entirely on the client side, meaning no external server or database is required. All data remains within your browser's local storage.

## 🚀 Key Features

- **Full Employee CRUD**: Manage your workforce with ease (Add, Edit, List, and Delete employees).
- **Attendance Tracking**: Mark daily presence, absence, lateness, or excused status for each employee.
- **Advanced Reporting**: Filter attendance records by Department, Employee, Date, or Month.
- **Professional PDF Export**: Generate and download attendance reports as high-quality PDF documents.
- **Premium UI/UX**: Built with a clean, modern aesthetic featuring smooth animations and a responsive dashboard.

## 🛠️ Technology Stack

This project is built using the following modern web technologies:

- **[React](https://react.dev/)**: For building a dynamic and component-based user interface.
- **[Vite](https://vitejs.dev/)**: A lightning-fast build tool for a smooth development experience.
- **[TypeScript](https://www.typescriptlang.org/)**: Ensures type safety and improves code reliability.
- **[Tailwind CSS](https://tailwindcss.com/)**: For utility-first, highly customizable styling and a premium design system.
- **[Lucide React](https://lucide.dev/)**: A beautiful collection of lightweight icons.

## 📦 Core Libraries Included

- **[`idb`](https://github.com/jakearchibald/idb)**: A small, yet powerful promise-based wrapper for IndexedDB to handle local data persistence.
- **[`jspdf`](https://github.com/parallax/jsPDF)** & **[`jspdf-autotable`](https://github.com/simonbengtsson/jsPDF-AutoTable)**: Used for generating professional, table-based PDF reports directly in the browser.
- **[`date-fns`](https://date-fns.org/)**: A modern JavaScript date utility library for easy date manipulation and formatting.
- **[`framer-motion`](https://www.framer.com/motion/)**: For creating fluid, high-performance animations throughout the app.

## 💾 How it Works (IndexedDB)

PresenTrack uses **IndexedDB**, a low-level API for client-side storage of significant amounts of structured data. 

- **Privacy First**: Your data never leaves your computer.
- **Persistence**: Data remains even after you refresh the page or close the browser.
- **Offline Capable**: Since there is no backend, the app works entirely locally.

> [!CAUTION]
> Because data is stored locally in your browser, clearing your "Site Data" or using "Incognito/Private" mode might result in data loss. We recommend exporting important reports to PDF regularly.

## 🏁 Getting Started

To run this project locally, follow these steps:

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Start the development server**:
   ```bash
   npm run dev
   ```

3. **Build for production**:
   ```bash
   npm run build
   ```

---

Developed with ❤️ for efficient workforce management.
