import { Project } from "../../../models/project.model.js";
import { User } from "../../../models/user.model.js";
import { Notification } from "../../../models/notification.model.js";
import { asyncHandler } from "../../../utils/asyncHandler.js";
import { dbServiceCreate, dbServicePaginate, dbServiceUpdateOne } from "../../../db/dbServices.js";

/**
 * Create a new project
 */
export const createProject = asyncHandler(async (req, res) => {
  const { name, description, members } = req.body;
  const createdBy = req.user._id;

  if (!name) {
    return res.badRequest({ message: "Project name is required" });
  }

  const projectData = {
    name,
    description,
    status: 'PENDING', // Set default status
    createdBy,
    members: members ? members.map(member => ({
      user: member.userId,
      role: member.role || 'EMPLOYEE'
    })) : []
  };

  // Add creator as owner
  projectData.members.push({
    user: createdBy,
    role: 'OWNER'
  });

  const project = await dbServiceCreate(Project, projectData);
  
  // Create notifications for added members
  if (members && members.length > 0) {
    const notifications = members.map(member => ({
      title: 'Added to Project',
      message: `You have been added to project: ${name}`,
      type: 'INFO',
      userId: member.userId,
      projectId: project._id
    }));
    
    await Notification.insertMany(notifications);
  }

  return res.success({
    data: project,
    message: "Project created successfully"
  });
});

/**
 * Get all projects for a user
 */
export const getUserProjects = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { page = 1, limit = 10, status, search } = req.query;

  let query = {
    isActive: true,
    isDeleted: false,
  };

  if (status) {
    query.status = status;
  }

  // Add search functionality
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } }
    ];
  }

  const options = {
    page: parseInt(page),
    limit: parseInt(limit),
    populate: [
      { path: 'createdBy', select: 'name email' },
      // { path: 'members.user', select: 'name email role' }
    ],
    sort: { createdAt: -1 }
  };
  console.log("options", options,query);
  const projects = await dbServicePaginate(Project, query, options);
  console.log("projects", projects);
  return res.success({
    data: projects,
    message: "Projects retrieved successfully"
  });
});

/**
 * Get project by ID
 */
export const getProjectById = asyncHandler(async (req, res) => {
  const { projectId } = req.params;
  const userId = req.user._id;

  const project = await Project.findOne({
    _id: projectId,
    $or: [
      { createdBy: userId },
      { 'members.user': userId }
    ],
    isActive: true,
    isDeleted: false
  }).populate([
    { path: 'createdBy', select: 'name email role' },
    { path: 'members.user', select: 'name email role' }
  ]);

  if (!project) {
    return res.badRequest({ message: "Project not found" });
  }

  return res.success({
    data: project,
    message: "Project retrieved successfully"
  });
});

/**
 * Update project
 */
export const updateProject = asyncHandler(async (req, res) => {
  const { projectId } = req.params;
  const { name, description, status } = req.body;
  const userId = req.user._id;

  const project = await Project.findOne({
    _id: projectId,
    $or: [
      { createdBy: userId },
      { 'members.user': userId, 'members.role': { $in: ['OWNER', 'MANAGER'] } }
    ],
    isActive: true,
    isDeleted: false
  });

  if (!project) {
    return res.badRequest({ message: "Project not found or access denied" });
  }

  const updateData = {};
  if (name) updateData.name = name;
  if (description !== undefined) updateData.description = description;
  if (status) updateData.status = status;

  const updatedProject = await dbServiceUpdateOne(Project, { _id: projectId }, updateData);

  return res.success({
    data: updatedProject,
    message: "Project updated successfully"
  });
});

/**
 * Add member to project
 */
export const addProjectMember = asyncHandler(async (req, res) => {
  const { projectId } = req.params;
  const { userId: newMemberId, role = 'EMPLOYEE' } = req.body;
  const currentUserId = req.user._id;

  const project = await Project.findOne({
    _id: projectId,
    $or: [
      { createdBy: currentUserId },
      { 'members.user': currentUserId, 'members.role': { $in: ['OWNER', 'MANAGER'] } }
    ],
    isActive: true,
    isDeleted: false
  });

  if (!project) {
    return res.badRequest({ message: "Project not found or access denied" });
  }

  // Check if user is already a member
  const existingMember = project.members.find(member => 
    member.user.toString() === newMemberId
  );

  if (existingMember) {
    return res.badRequest({ message: "User is already a member of this project" });
  }

  // Verify the user exists
  const user = await User.findById(newMemberId);
  if (!user) {
    return res.badRequest({ message: "User not found" });
  }

  // Add member
  project.members.push({
    user: newMemberId,
    role
  });

  await project.save();

  // Create notification
  await dbServiceCreate(Notification, {
    title: 'Added to Project',
    message: `You have been added to project: ${project.name}`,
    type: 'INFO',
    userId: newMemberId,
    projectId: project._id
  });

  return res.success({
    data: project,
    message: "Member added successfully"
  });
});

/**
 * Remove member from project
 */
export const removeProjectMember = asyncHandler(async (req, res) => {
  const { projectId, userId } = req.params;
  const currentUserId = req.user._id;

  const project = await Project.findOne({
    _id: projectId,
    $or: [
      { createdBy: currentUserId },
      { 'members.user': currentUserId, 'members.role': { $in: ['OWNER', 'MANAGER'] } }
    ],
    isActive: true,
    isDeleted: false
  });

  if (!project) {
    return res.badRequest({ message: "Project not found or access denied" });
  }

  // Cannot remove project owner
  if (project.createdBy.toString() === userId) {
    return res.badRequest({ message: "Cannot remove project owner" });
  }

  project.members = project.members.filter(member => 
    member.user.toString() !== userId
  );

  await project.save();

  // Create notification
  await dbServiceCreate(Notification, {
    title: 'Removed from Project',
    message: `You have been removed from project: ${project.name}`,
    type: 'WARNING',
    userId: userId,
    projectId: project._id
  });

  return res.success({
    data: project,
    message: "Member removed successfully"
  });
});

/**
 * Delete project
 */
export const deleteProject = asyncHandler(async (req, res) => {
  const { projectId } = req.params;
  const userId = req.user._id;

  const project = await Project.findOne({
    _id: projectId,
    createdBy: userId,
    isActive: true,
    isDeleted: false
  });

  if (!project) {
    return res.badRequest({ message: "Project not found or access denied" });
  }

  await dbServiceUpdateOne(Project, { _id: projectId }, { 
    isDeleted: true, 
    isActive: false 
  });

  return res.success({
    message: "Project deleted successfully"
  });
});
