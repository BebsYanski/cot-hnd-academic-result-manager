import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

const root = dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(root, 'index.html'),
        "academic-results-manager": resolve(root, 'pages/academic-results-manager/index.html'),
        "academic-sessions": resolve(root, 'pages/academic-sessions/index.html'),
        "communication": resolve(root, 'pages/communication/index.html'),
        "courses": resolve(root, 'pages/courses/index.html'),
        "dashboard": resolve(root, 'pages/dashboard/index.html'),
        "departments": resolve(root, 'pages/departments/index.html'),
        "excel-import": resolve(root, 'pages/excel-import/index.html'),
        "help-centre": resolve(root, 'pages/help-centre/index.html'),
        "mark-entry": resolve(root, 'pages/mark-entry/index.html'),
        "reports-statistics": resolve(root, 'pages/reports-statistics/index.html'),
        "results-review": resolve(root, 'pages/results-review/index.html'),
        "settings-backup": resolve(root, 'pages/settings-backup/index.html'),
        "students": resolve(root, 'pages/students/index.html'),
        "transcript-preview": resolve(root, 'pages/transcript-preview/index.html'),
      },
    },
  },
})
