import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  server: {
    port: 8080,
    host: true,
    open: false,
    // 解决跨域和资源加载问题
    fs: {
      strict: false,
      allow: ['..']
    }
  },
  optimizeDeps: {
    exclude: ['@imgly/background-removal']
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'imgly-bg-removal': ['@imgly/background-removal']
        }
      }
    }
  },
  // 配置静态资源处理
  assetsInclude: ['**/*.wasm', '**/*.onnx', '**/*.json']
})
