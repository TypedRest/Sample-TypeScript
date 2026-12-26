import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Forward API requests to the service started with "npm start"
const service = "http://localhost:3000";

export default defineConfig({
    plugins: [react()],
    server: {
        proxy: {
            "/contacts": service,
            "/openapi.yaml": service,
            "/scalar": service
        }
    }
});
