import { fileURLToPath, URL } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue2'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const proxyTarget = env.VITE_DEV_PROXY_TARGET || 'http://localhost:8081'

  return {
    plugins: [vue()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    server: {
      proxy: {
        '/api': {
          target: proxyTarget,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, ''),
        },
      },
    },
    build: {
      outDir: 'dist',
      sourcemap: false,
      // 按需导入后主包约 515 kB（gzip 约 147 kB），为应用壳保留合理阈值。
      chunkSizeWarningLimit: 600,
    },
    test: {
      environment: 'jsdom',
      include: ['tests/**/*.spec.js'],
      setupFiles: ['./tests/setup.js'],
      restoreMocks: true,
    },
  }
})
