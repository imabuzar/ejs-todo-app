import express from "express";
import Task from "../models/Task.js";

const router = express.Router();

router.get("/", (_req, res) => {
  res.render("index", { currentPage: "home" });
});

// All tasks page
router.get("/tasks", async (req, res, next) => {
  try {
    const { q } = req.query;
    const filter = {};

    if (q) {
      filter.$or = [
        { title: { $regex: q, $options: "i" } },
        { description: { $regex: q, $options: "i" } },
      ];
    }

    const tasks = await Task.find(filter).sort({ createdAt: -1 });
    res.render("tasks", { currentPage: "allTasks", q, tasks });
  } catch (error) {
    next(error);
  }
});

// Add new task page
router.get("/tasks/new", (_req, res) => {
  res.render("add-task", { currentPage: "addTask" });
});

// Edit task page
router.get("/tasks/:id/edit", async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).render("errors/404");
    }
    res.render("edit-task", { currentPage: "editTask", task });
  } catch (error) {
    next(error);
  }
});

// Handle create new task
router.post("/tasks", async (req, res, next) => {
  try {
    const { title, description, priority } = req.body;
    await Task.create({ title, description, priority });
    res.redirect("/tasks");
  } catch (error) {
    next(error);
  }
});

// Handle Update, Delete
router.post("/tasks/:id", async (req, res, next) => {
  try {
    const { _method } = req.query;
    const { id } = req.params;

    // Update
    if (_method === "PUT") {
      const { title, description, completed, priority } = req.body;

      const updatedTask = await Task.findByIdAndUpdate(
        id,
        { title, description, completed: !!completed, priority },
        { returnDocument: "after", runValidators: true },
      );
      if (!updatedTask) {
        return res.status(404).render("errors/404");
      }

      return res.redirect("/tasks");
    }

    // Delete
    if (_method === "DELETE") {
      const deletedTask = await Task.findByIdAndDelete(id);
      if (!deletedTask) {
        return res.status(404).render("errors/404");
      }

      return res.redirect("/tasks");
    }

    res.status(400).render("errors/400");
  } catch (error) {
    next(error);
  }
});

// 404
router.use((_req, res, _next) => {
  res.status(404).render("errors/404");
});

// Error Middleware
router.use((err, _req, res, _next) => {
  res.status(500).render("errors/error", { error: "Internal Server Error", message: err.message });
});

export default router;
