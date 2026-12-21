const mongoose = require("mongoose");
const PageSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  sections: { type: Array, default: [] },
  html: { type: String, default: "" },
  status: { type: String, enum: ["draft", "published"], default: "draft" },
  publishedAt: Date
}, { timestamps: true });
module.exports = mongoose.model("Page", PageSchema);
