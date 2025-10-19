import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

// serve all files (HTML, CSS, JS, images)
app.use(express.static(__dirname));

// endpoint to return list of slideshow images
app.get("/img/:folder/list", (req, res) => {
  const folderName = req.params.folder;
  const folderPath = path.join(__dirname, "img", folderName);

  fs.readdir(folderPath, (err, files) => {
    if (err) return res.status(500).json({ error: "Failed to read folder" });

    const images = files.filter(f => /\.(jpg|jpeg|png|gif|webp)$/i.test(f));
    res.json(images);
  });
});

app.listen(PORT, () =>
  console.log(`✅ Server running at http://localhost:${PORT}`)
);
