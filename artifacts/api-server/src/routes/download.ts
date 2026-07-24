import { Router } from "express";
import path from "path";
import fs from "fs";

const router = Router();

router.get("/download/sweety-project.zip", (req, res) => {
  const filePath = path.resolve(
    process.cwd(),
    "artifacts/api-server/sweety-project.zip",
  );

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({
      success: false,
      message: "ZIP file not found",
    });
  }

  res.download(filePath, "sweety-project.zip");
});

export default router;
