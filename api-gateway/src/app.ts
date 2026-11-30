import express from "express";
import swaggerUi from "swagger-ui-express";
import { swaggerDocument } from "./docs/swagger.js";
import proxyRoutes from "./routes/proxy.routes.js";
import { requestLogger } from "./middlewares/request-logger.middlewares.js";

const app = express();

app.use(requestLogger);

app.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "API Gateway is healthy",
        status: "UP"
    });
});

// Expose OpenAPI JSON spec and Swagger UI
app.get("/docs.json", (req, res) => {
    res.setHeader("Content-Type", "application/json");
    res.send(swaggerDocument);
});
app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.use(proxyRoutes);

export default app;
