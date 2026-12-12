import path from "node:path";
import express from "express";
import connectDB from "./config/database.js";
import api from "./routes/api.js";
import pages from "./routes/pages.js";

const app = express();

const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || "localhost";
const PUBLIC_PATH = path.resolve(import.meta.dirname, "..", "public");

// Settings
app.set("view engine", "ejs");
app.set("views", path.join(import.meta.dirname, "views"));

// Built-in middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(PUBLIC_PATH));

// Routes
app.use("/api", api);
app.use("/", pages);

// Database connection
await connectDB();

app.listen(PORT, HOST, () => {
  console.log(`Server running on http://${HOST}:${PORT}`);
});
