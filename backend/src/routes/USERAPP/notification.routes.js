import express from "express";
import {
  getUserNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  getUnreadCount,
  deleteNotification
} from "../../controllers/userapp/v1/notification.Controller.js";
import { authenticateToken } from "../../middlewares/auth.middlewares.js";

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Notification routes
router.get("/", getUserNotifications);
router.get("/unread-count", getUnreadCount);
router.put("/:notificationId/read", markNotificationAsRead);
router.put("/read-all", markAllNotificationsAsRead);
router.delete("/:notificationId", deleteNotification);

export default router;
