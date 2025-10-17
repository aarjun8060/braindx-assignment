import { Router } from "express";
import {
  getEmployeesList,
  getUser,
  login,
  logout,
  register,
} from "../../controllers/userapp/v1/auth.Controller.js";
import { authenticateToken, requireRole } from "../../middlewares/auth.middlewares.js";

const router = Router();

router.route("/register").post(register);
router.route("/login").post(login);
router.route("/logout").post(logout);
router.route("/me").get(authenticateToken, getUser);
router.route("/get-employees").get(authenticateToken, requireRole(['ADMIN', 'MANAGER']), getEmployeesList);

export default router;
