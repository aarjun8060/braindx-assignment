import { Router } from "express";
import {
  createRole,
  getAllRoles,
  getRoleById,
  updateRole,
  deleteRole,
  getRolesByProject,
} from "../../controllers/userapp/v1/role.Controller.js";
import { authenticateToken } from "../../middlewares/auth.middlewares.js";

const router = Router();

// Create a new role
router.route("/").post(authenticateToken, createRole);

// Get all roles with pagination and optional project filter
router.route("/").get(authenticateToken, getAllRoles);

// Get roles by project ID
router.route("/project/:projectId").get(authenticateToken, getRolesByProject);

// Get role by ID
router.route("/:id").get(authenticateToken, getRoleById);

// Update role by ID
router.route("/:id").put(authenticateToken, updateRole);

// Delete role by ID (soft delete)
router.route("/:id").delete(authenticateToken, deleteRole);

export default router;
