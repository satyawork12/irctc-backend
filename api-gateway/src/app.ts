import express from "express";
import proxyRoutes from "./routes/proxy.routes";
import { requestLogger } from "./middlewares/request-logger.middlewares";

const app = express();

app.use(requestLogger);

app.get("/health", (req, res) => {
    res.status(200).json({
        success: true, message: "API Gateway is healthy", status: "UP"
    })
}); 

app.use(proxyRoutes);

export default app;