import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
	plugins: [react()],
	// 127.0.0.1 rather than localhost: Safari can remember an HTTPS-only rule
	// for localhost from other projects and then refuse plain http.
	server: { host: "127.0.0.1", open: true },
});
