import express from "express";
import {
  createTask,
  getProjectTasks,
  getUserTasks,
  updateTaskStatus,
  updateTask,
  getTaskById,
  deleteTask
} from "../../controllers/userapp/v1/task.Controller.js";
import {
  authenticateToken,
  requireRole,
} from "../../middlewares/auth.middlewares.js";

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Task routes
router.post("/", requireRole(['ADMIN', 'MANAGER']), createTask);
// router.get("/project/:projectId", requireProjectAccess, getProjectTasks);
router.get("/", getUserTasks);
router.get("/:taskId", getTaskById);
router.put("/:taskId/status", updateTaskStatus);
router.put("/:taskId", requireRole(['ADMIN', 'MANAGER']), updateTask);
router.delete("/:taskId", requireRole(['ADMIN', 'MANAGER']), deleteTask);

export default router;
