import { Router } from "express";
import { createProxyMiddleware } from "http-proxy-middleware";
import { env } from "../config/env.js";

const router = Router();

const userServiceProxy = createProxyMiddleware({
    target: env.USER_SERVICE_URL,
    changeOrigin: true,
    pathFilter: ["/api/v1/auth", "/api/v1/users"],
});

router.use(userServiceProxy);       

export default router;