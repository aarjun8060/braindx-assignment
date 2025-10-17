import express from "express";
import {
  createProject,
  getUserProjects,
  getProjectById,
  updateProject,
  addProjectMember,
  removeProjectMember,
  deleteProject
} from "../../controllers/userapp/v1/project.Controller.js";
import {
  authenticateToken,
  requireRole,
} from "../../middlewares/auth.middlewares.js";

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Project routes
router.post("/", requireRole(['ADMIN', 'MANAGER']), createProject);
router.get("/", requireRole(['ADMIN', 'MANAGER','EMPLOYEE']), getUserProjects);

export default router;
