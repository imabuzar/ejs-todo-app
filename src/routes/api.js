import express from "express";
import mongoose from "mongoose";
import Task from "../models/Task.js";

const router = express.Router();

// Get all tasks
router.get("/tasks", async (_req, res, next) => {
  try {
    const tasks = await Task.find();
    res.status(200).json({ total: tasks.length, tasks });
  } catch (error) {
    next(error);
  }
});

// Get task by id
router.get("/tasks/:id", async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: "Invalid task id" });
    }

    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ error: "Task not found" });
    }

    res.status(200).json(task);
  } catch (error) {
    next(error);
  }
});

// Add task
router.post("/tasks", async (req, res, next) => {
  try {
    if (!req.body) {
      return res.status(400).json({ error: "Request body is empty" });
    }

    const { title, description = "", priority } = req.body;

    if (typeof title !== "string" || title.trim().length === 0) {
      return res.status(400).json({ error: "Title must be a non-empty string" });
    }
    if (!["high", "medium", "low"].includes(priority)) {
      return res.status(400).json({ error: "Priority must be in ['high', 'medium', 'low']" });
    }

    const task = await Task.create({ title, description, priority });
    const { _id, ...rest } = task.toObject();

    res
      .status(201)
      .json({ success: true, message: "Created successfully", task: { _id, ...rest } });
  } catch (error) {
    next(error);
  }
});

// Update a task
router.put("/tasks/:id", async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: "Invalid task id" });
    }

    const { title, description, completed, priority } = req.body;

    const updatedTask = await Task.findByIdAndUpdate(
      req.params.id,
      { title, description, completed, priority },
      { returnDocument: "after", runValidators: true },
    );
    if (!updatedTask) {
      return res.status(404).json({ error: "Task not found" });
    }
    res.json({ success: true, message: "Task updated", task: updatedTask });
  } catch (error) {
    next(error);
  }
});

// Delete a task
router.delete("/tasks/:id", async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: "Invalid task id" });
    }

    const deletedTask = await Task.findByIdAndDelete(req.params.id);
    if (!deletedTask) {
      return res.status(404).json({ error: "Task not found" });
    }

    res.json({ success: true, message: "Task deleted", id: req.params.id });
  } catch (error) {
    next(error);
  }
});

// 404
router.use((_req, res, _next) => {
  res.status(404).json({ error: "Sorry, we couldn't find that route!" });
});

// Error Middleware
router.use((err, _req, res, _next) => {
  res.status(500).json({ error: `Internal Server Error: ${err.message}` });
});

export default router;
