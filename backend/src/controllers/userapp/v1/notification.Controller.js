import { Notification } from "../../../models/notification.model.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";
import { dbServiceUpdateOne } from "../../../db/dbServices.js";

/**
 * Get user notifications
 */
export const getUserNotifications = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { page = 1, limit = 10, read } = req.query;

  let query = {
    userId,
    isActive: true,
    isDeleted: false
  };

  if (read !== undefined) {
    query.read = read === 'true';
  }

  const options = {
    page: parseInt(page),
    limit: parseInt(limit),
    sort: { createdAt: -1 }
  };

  const notifications = await Notification.paginate(query, options);

  return res.success({
    data: notifications,
    message: "Notifications retrieved successfully"
  });
});

/**
 * Mark notification as read
 */
export const markNotificationAsRead = asyncHandler(async (req, res) => {
  const { notificationId } = req.params;
  const userId = req.user._id;

  const notification = await Notification.findOne({
    _id: notificationId,
    userId,
    isActive: true,
    isDeleted: false
  });

  if (!notification) {
    return res.badRequest({ message: "Notification not found" });
  }

  const updatedNotification = await dbServiceUpdateOne(
    Notification, 
    { _id: notificationId }, 
    { read: true }
  );

  return res.success({
    data: updatedNotification,
    message: "Notification marked as read"
  });
});

/**
 * Mark all notifications as read
 */
export const markAllNotificationsAsRead = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  await Notification.updateMany(
    { userId, read: false, isActive: true, isDeleted: false },
    { read: true }
  );

  return res.success({
    message: "All notifications marked as read"
  });
});

/**
 * Get unread notification count
 */
export const getUnreadCount = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const count = await Notification.countDocuments({
    userId,
    read: false,
    isActive: true,
    isDeleted: false
  });

  return res.success({
    data: { count },
    message: "Unread count retrieved successfully"
  });
});

/**
 * Delete notification
 */
export const deleteNotification = asyncHandler(async (req, res) => {
  const { notificationId } = req.params;
  const userId = req.user._id;

  const notification = await Notification.findOne({
    _id: notificationId,
    userId,
    isActive: true,
    isDeleted: false
  });

  if (!notification) {
    return res.badRequest({ message: "Notification not found" });
  }

  await dbServiceUpdateOne(Notification, { _id: notificationId }, { 
    isDeleted: true, 
    isActive: false 
  });

  return res.success({
    message: "Notification deleted successfully"
  });
});
