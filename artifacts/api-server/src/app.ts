import express, { type Express, type Request, type Response } from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import path from "path";
import fs from "fs";
import { execSync } from "child_process";
import router from "./routes";
import { logger } from "./lib/logger";

const app: Express = express();

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api", router);

// Download endpoint — auto-generates the zip if missing
app.get("/api/download/sweety-project.zip", (_req: Request, res: Response) => {
  // The zip lives next to the built artifact, one level up from dist/
  const zipPath = path.resolve(import.meta.dirname, "..", "sweety-project.zip");
  // Workspace root is three levels up: artifacts/api-server/dist -> workspace
  const workspaceRoot = path.resolve(import.meta.dirname, "..", "..", "..");

  const EXCLUDES = [
    "--exclude=*.git*",
    "--exclude=*node_modules*",
    "--exclude=*/dist/*",
    "--exclude=*/.expo/*",
    "--exclude=*/android/*",
    "--exclude=*/ios/*",
    "--exclude=*/__pycache__/*",
    "--exclude=*/venv/*",
    "--exclude=*/build/*",
    "--exclude=*/.dart_tool/*",
    "--exclude=*/.flutter-plugins*",
    "--exclude=**/*.map",
    "--exclude=artifacts/api-server/sweety-project.zip",
  ].join(" ");

  try {
    if (!fs.existsSync(zipPath)) {
      logger.info("ZIP not found — generating now...");
      execSync(
        `cd "${workspaceRoot}" && zip -r "${zipPath}" . ${EXCLUDES}`,
        { stdio: "pipe", timeout: 120_000 }
      );
      logger.info("ZIP generated successfully");
    }

    const stat = fs.statSync(zipPath);
    res.setHeader("Content-Type", "application/zip");
    res.setHeader("Content-Disposition", 'attachment; filename="sweety-project.zip"');
    res.setHeader("Content-Length", stat.size);
    res.setHeader("Cache-Control", "no-cache");

    const stream = fs.createReadStream(zipPath);
    stream.on("error", (err) => {
      logger.error({ err }, "Stream error while sending ZIP");
      if (!res.headersSent) res.status(500).json({ error: "Failed to stream file" });
    });
    stream.pipe(res);
  } catch (err) {
    logger.error({ err }, "Failed to generate or serve ZIP");
    res.status(500).json({ error: "ZIP generation failed", detail: String(err) });
  }
});

export default app;
