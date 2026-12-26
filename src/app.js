import authRoutes from "./routes/auth.routes.js";
import leadsRoutes from "./routes/leads.routes.js";
// import campaignsRoutes from "./routes/campaigns.routes.js";
// import applicationsRoutes from "./routes/applications.routes.js";
// import documentsRoutes from "./routes/documents.routes.js";
// import feesRoutes from "./routes/fees.routes.js";
// import registrationsRoutes from "./routes/registrations.routes.js";
// import handoversRoutes from "./routes/handovers.routes.js";
// import reportsRoutes from "./routes/reports.routes.js";
// import auditlogsRoutes from "./routes/audit.routes.js";
import healthcheckRoute from "./routes/healthcheck.routes.js";
import apiResponse from "./utils/api-response.js";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

const app = express();

app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(express.static("./public"));

const allowedOrigins = [
  "http://localhost:5500",
  "http://localhost:3000",
  "https://example.com",
];

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  }),
);

app.use(cookieParser());

// Mount Base Routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/leads", leadsRoutes);
// app.use("/api/v1/campaigns", campaignsRoutes);
// app.use("/api/v1/applications", applicationsRoutes);
// app.use("/api/v1/documents", documentsRoutes);
// app.use("/api/v1/fees", feesRoutes);
// app.use("/api/v1/registrations", registrationsRoutes);
// app.use("/api/v1/handovers", handoversRoutes);
// app.use("/api/v1/audit-logs", auditlogsRoutes);
// app.use("/api/v1/reports", reportsRoutes);

// Mount health check route
app.use("/healthcheck", healthcheckRoute);

// handle 4O4
app.use((req, res) => {
  res.status(404).json(new apiResponse(404, {}, "404 not found"));
});

// Centralized error handler (must have 4 args)
app.use((err, req, res, next) => {
  const status = err.statusCode || err.status || 500;
  res
    .status(status)
    .json(
      new apiResponse(status, null, err.message || "Internal server error"),
    );
});

export default app;
