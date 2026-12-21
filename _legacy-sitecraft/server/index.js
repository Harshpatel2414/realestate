require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const Page = require("./models/Page");

const app = express();
app.use(cors());
app.use(express.json({ limit: "2mb" }));

app.get("/api/health", (_req, res) => res.json({ ok: true, service: "SiteCraft API" }));

app.post("/api/pages", async (req, res) => {
  try {
    const { title, slug, sections, html, status } = req.body;
    if (!title || !slug) return res.status(400).json({ message: "title and slug are required" });
    const normalizedSlug = slug.replace(/^\/+/, "").toLowerCase();
    const page = await Page.findOneAndUpdate(
      { slug: normalizedSlug },
      { title, slug: normalizedSlug, sections: sections || [], html: html || "", status: status || "draft" },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );
    res.status(200).json(page);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.get("/api/pages", async (_req, res) => {
  try { res.json(await Page.find().sort({ updatedAt: -1 })); }
  catch (error) { res.status(500).json({ message: error.message }); }
});

app.get("/api/pages/:slug", async (req, res) => {
  try {
    const page = await Page.findOne({ slug: req.params.slug.toLowerCase() });
    if (!page) return res.status(404).json({ message: "Page not found" });
    res.json(page);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

app.patch("/api/pages/:slug/publish", async (req, res) => {
  try {
    const page = await Page.findOneAndUpdate(
      { slug: req.params.slug.toLowerCase() },
      { status: "published", publishedAt: new Date() },
      { new: true }
    );
    if (!page) return res.status(404).json({ message: "Page not found" });
    res.json(page);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

app.delete("/api/pages/:slug", async (req, res) => {
  try {
    const page = await Page.findOneAndDelete({ slug: req.params.slug.toLowerCase() });
    if (!page) return res.status(404).json({ message: "Page not found" });
    res.json({ message: "Page deleted successfully", slug: req.params.slug });
  } catch (error) { res.status(500).json({ message: error.message }); }
});

const PORT = process.env.PORT || 5000;
mongoose.connect(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/sitecraft")
  .then(() => app.listen(PORT, () => console.log(`SiteCraft API running on ${PORT}`)))
  .catch(err => { console.error("MongoDB connection failed:", err.message); process.exit(1); });
