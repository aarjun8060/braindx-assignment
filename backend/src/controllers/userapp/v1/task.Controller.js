import { Task } from "../../../models/task.model.js";
import { Project } from "../../../models/project.model.js";
import { User } from "../../../models/user.model.js";
import { Notification } from "../../../models/notification.model.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";
import { dbServiceCreate, dbServiceFindOne, dbServiceUpdateOne } from "../../../db/dbServices.js";

/**
 * Create a new task
 */
export const createTask = asyncHandler(async (req, res) => {
  const { title, description, priority, deadline, projectId, assignedTo } = req.body;
  const createdBy = req.user._id;

  if (!title || !projectId) {
    return res.badRequest({ message: "Task title and project ID are required" });
  }

  // Verify project access
  const project = await Project.findOne({
    _id: projectId,
    $or: [
      { createdBy: createdBy },
    ],
    isActive: true,
    isDeleted: false
  });

  if (!project) {
    return res.badRequest({ message: "Project not found or access denied" });
  }

  // Verify assigned user is project member if assignedTo is provided
  if (assignedTo) {
    const isMember = project.members.some(member => 
      member.user.toString() === assignedTo
    );
    if (!isMember) {
      return res.badRequest({ message: "Assigned user must be a project member" });
    }
  }

  const taskData = {
    title,
    description,
    priority: priority || 'MEDIUM',
    deadline: deadline ? new Date(deadline) : null,
    projectId,
    assignedTo: assignedTo || null,
    createdBy
  };

  const task = await dbServiceCreate(Task, taskData);

  // Create notification for assigned user and project managers
  const projectData = await Project.findById(projectId);
  const managers = projectData.members.filter(member => 
    member.role === 'MANAGER' || member.role === 'OWNER'
  );

  const notifications = [];

  // Notify assigned user
  if (assignedTo) {
    notifications.push({
      title: 'New Task Assigned',
      message: `You have been assigned a new task: ${title}`,
      type: 'INFO',
      userId: assignedTo,
      taskId: task._id,
      projectId: projectId
    });
  }

  // Notify project managers about new task
  managers.forEach(manager => {
    notifications.push({
      title: 'New Task Created',
      message: `A new task "${title}" has been created in project "${projectData.name}"`,
      type: 'INFO',
      userId: manager.user._id,
      taskId: task._id,
      projectId: projectId
    });
  });

  await Notification.insertMany(notifications);

  // No WebSocket notifications for task creation - only task status updates

  return res.success({
    data: task,
    message: "Task created successfully"
  });
});

/**
 * Get tasks for a project
 */
export const getProjectTasks = asyncHandler(async (req, res) => {
  const { projectId } = req.params;
  const userId = req.user._id;
  const { page = 1, limit = 10, status, priority, assignedTo, search } = req.query;

  // Verify project access
  const project = await Project.findOne({
    _id: projectId,
    $or: [
      { createdBy: userId },
      { 'members.user': userId }
    ],
    isActive: true,
    isDeleted: false
  });

  if (!project) {
    return res.badRequest({ message: "Project not found or access denied" });
  }

  let query = {
    projectId,
    isActive: true,
    isDeleted: false
  };

  if (status) query.status = status;
  if (priority) query.priority = priority;
  if (assignedTo) query.assignedTo = assignedTo;

  // Add search functionality
  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } }
    ];
  }

  const options = {
    page: parseInt(page),
    limit: parseInt(limit),
    populate: [
      { path: 'assignedTo', select: 'name email role' },
      { path: 'createdBy', select: 'name email role' }
    ],
    sort: { createdAt: -1 }
  };

  const tasks = await Task.paginate(query, options);

  return res.success({
    data: tasks,
    message: "Tasks retrieved successfully"
  });
});

/**
 * Get user's assigned tasks
 */
export const getUserTasks = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { page = 1, limit = 10, status, priority, search, assignedTo } = req.query;

  let query = {
    isActive: true,
    isDeleted: false
  };
  if([2,3].includes(req.user.userType)) {
    query.createdBy = userId;
  }else{
    query.assignedTo = userId;
  }
  if (status) query.status = status;
  if (priority) query.priority = priority;
  if (assignedTo) query.assignedTo = assignedTo;

  // Add search functionality
  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } }
    ];
  }

  const options = {
    page: parseInt(page),
    limit: parseInt(limit),
    populate: [
      { path: 'projectId', select: 'name description' },
      { path: 'createdBy', select: 'name email role' },
      { path: 'assignedTo', select: 'name email role' }
    ],
    sort: { createdAt: -1 }
  };
  console.log("query", query);
  const tasks = await Task.paginate(query, options);

  return res.success({
    data: tasks,
    message: "Tasks retrieved successfully"
  });
});

/**
 * Update task status
 */
export const updateTaskStatus = asyncHandler(async (req, res) => {
  const { taskId } = req.params;
  const { status, deadline } = req.body;
  const userId = req.user._id;
  let query = {
    _id: taskId,
    $or: [
      { createdBy: userId },
      { 'assignedTo': userId }
    ],
    isActive: true,
    isDeleted: false
  };

  const task = await dbServiceFindOne(Task, query);

  if (!task) {
    return res.badRequest({ message: "Task not found or access denied" });
  }

  const updateData = {};
  if (status) updateData.status = status;
  if (deadline) updateData.deadline = new Date(deadline);

  const updatedTask = await dbServiceUpdateOne(Task, { _id: taskId }, updateData);

  // Create notification for project managers and team members
  if (status && status !== task.status) {
    const projectData = await Project.findById(task.projectId._id).populate('members.user');
    
    // Get all managers and the project creator
    const managers = projectData.members.filter(member => 
      member.role === 'MANAGER' || member.role === 'OWNER'
    );
    
    // Add project creator as a manager if not already included
    const creatorIsManager = managers.some(manager => 
      manager.user._id.toString() === projectData.createdBy.toString()
    );
    
    if (!creatorIsManager) {
      const creator = await User.findById(projectData.createdBy);
      managers.push({
        user: creator,
        role: 'OWNER'
      });
    }

    console.log('Managers to notify:', managers.map(m => ({ 
      name: m.user.name, 
      role: m.role, 
      id: m.user._id 
    })));

    // Create notifications for managers
    const notifications = managers.map(manager => ({
      title: 'Task Status Updated',
      message: `Task "${task.title}" status changed from ${task.status} to ${status} by ${req.user.name}`,
      type: 'INFO',
      userId: manager.user._id,
      taskId: task._id,
      projectId: task.projectId._id
    }));

    // Also notify the task creator if they're not already included
    const isCreatorIncluded = managers.some(manager => 
      manager.user._id.toString() === task.createdBy.toString()
    );
    
    if (!isCreatorIncluded && task.createdBy.toString() !== req.user._id.toString()) {
      notifications.push({
        title: 'Task Status Updated',
        message: `Task "${task.title}" status changed from ${task.status} to ${status} by ${req.user.name}`,
        type: 'INFO',
        userId: task.createdBy,
        taskId: task._id,
        projectId: task.projectId._id
      });
    }

    console.log('Creating notifications:', notifications.length);
    await Notification.insertMany(notifications);

    // Emit WebSocket notifications
    const io = req.app.get('io');
    if (io) {
      console.log('Emitting WebSocket notifications...');
      
      // Broadcast task update to all project members
      io.to(`project-${task.projectId._id}`).emit('task-status-changed', {
        taskId: task._id,
        projectId: task.projectId._id,
        oldStatus: task.status,
        newStatus: status,
        updatedBy: {
          userId: req.user._id,
          userName: req.user.name,
          userEmail: req.user.email
        },
        taskTitle: task.title,
        timestamp: new Date()
      });

      // Send individual notifications to managers
      managers.forEach(manager => {
        console.log(`Sending notification to manager: ${manager.user.name} (${manager.user._id})`);
        io.to(`notifications-${manager.user._id}`).emit('notification', {
          title: 'Task Status Updated',
          message: `Task "${task.title}" status changed from ${task.status} to ${status} by ${req.user.name}`,
          type: 'INFO',
          taskId: task._id,
          projectId: task.projectId._id,
          timestamp: new Date()
        });
      });

      // Notify task creator if they're not already included
      if (!isCreatorIncluded && task.createdBy.toString() !== req.user._id.toString()) {
        console.log(`Sending notification to task creator: ${task.createdBy}`);
        io.to(`notifications-${task.createdBy}`).emit('notification', {
          title: 'Task Status Updated',
          message: `Task "${task.title}" status changed from ${task.status} to ${status} by ${req.user.name}`,
          type: 'INFO',
          taskId: task._id,
          projectId: task.projectId._id,
          timestamp: new Date()
        });
      }
    }
  }

  return res.success({
    data: updatedTask,
    message: "Task updated successfully"
  });
});

/**
 * Update task (for managers)
 */
export const updateTask = asyncHandler(async (req, res) => {
  const { taskId } = req.params;
  const { title, description, priority, deadline, assignedTo, status } = req.body;
  const userId = req.user._id;

  const task = await Task.findOne({
    _id: taskId,
    isActive: true,
    isDeleted: false
  }).populate('projectId');

  if (!task) {
    return res.badRequest({ message: "Task not found" });
  }

  // Check if user can update this task
  const project = await Project.findById(task.projectId._id);
 
  const updateData = {};
  if (title) updateData.title = title;
  if (description !== undefined) updateData.description = description;
  if (priority) updateData.priority = priority;
  if (deadline) updateData.deadline = new Date(deadline);
  if (assignedTo) updateData.assignedTo = assignedTo;
  if (status) updateData.status = status;

  const updatedTask = await dbServiceUpdateOne(Task, { _id: taskId }, updateData);

  // Create notification if task was reassigned
  if (assignedTo && assignedTo !== task.assignedTo?.toString()) {
    await dbServiceCreate(Notification, {
      title: 'Task Assigned',
      message: `You have been assigned a task: ${title || task.title}`,
      type: 'INFO',
      userId: assignedTo,
      taskId: task._id,
      projectId: task.projectId._id
    });
  }

  return res.success({
    data: updatedTask,
    message: "Task updated successfully"
  });
});

/**
 * Get task by ID
 */
export const getTaskById = asyncHandler(async (req, res) => {
  const { taskId } = req.params;
  const userId = req.user._id;

  const task = await Task.findOne({
    _id: taskId,
    isActive: true,
    isDeleted: false
  }).populate([
    { path: 'assignedTo', select: 'name email role' },
    { path: 'createdBy', select: 'name email role' },
    { path: 'projectId', select: 'name description' }
  ]);

  if (!task) {
    return res.badRequest({ message: "Task not found" });
  }

  // Check access
  const project = await Project.findById(task.projectId._id);
  const hasAccess = project.createdBy.toString() === userId ||
    project.members.some(member => member.user.toString() === userId) ||
    task.assignedTo?._id.toString() === userId;

  if (!hasAccess) {
    return res.badRequest({ message: "Access denied" });
  }

  return res.success({
    data: task,
    message: "Task retrieved successfully"
  });
});

/**
 * Delete task
 */
export const deleteTask = asyncHandler(async (req, res) => {
  const { taskId } = req.params;
  const userId = req.user._id;

  const task = await Task.findOne({
    _id: taskId,
    isActive: true,
    isDeleted: false
  });

  if (!task) {
    return res.badRequest({ message: "Task not found" });
  }

  // Check if user can delete this task
  const project = await Project.findById(task.projectId);
  const isCreator = task.createdBy.toString() === userId;
  const isManager = project.members.some(member => 
    member.user.toString() === userId && 
    (member.role === 'MANAGER' || member.role === 'OWNER')
  );

  if (!isCreator && !isManager && req.user.role !== 'ADMIN') {
    return res.badRequest({ message: "Access denied" });
  }

  await dbServiceUpdateOne(Task, { _id: taskId }, { 
    isDeleted: true, 
    isActive: false 
  });

  return res.success({
    message: "Task deleted successfully"
  });
});

