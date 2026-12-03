import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
	plugins: [react(), tailwindcss()],
	build: {
		// 游戏资源一律落盘：保留内容哈希与 app:// 的 MIME 链路，避免小文件被内联成 data URL
		assetsInlineLimit: 0,
	},
	server: {
		port: 5173,
		strictPort: true,
	},
});
