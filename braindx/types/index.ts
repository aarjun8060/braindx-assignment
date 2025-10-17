export type ColorFormat = "hex" | "rgb" | "hsl" | "oklch";
export type ProjectStatus = "PENDING" | "IN_PROGRESS" | "COMPLETED" | "ON_HOLD" | "CANCELLED";
export type ProjectRole = "OWNER" | "MANAGER" | "EMPLOYEE";
export type TaskStatus = "PENDING" | "IN_PROGRESS" | "COMPLETED" | "ON_HOLD" | "CANCELLED";
export type TaskPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

export interface ProjectMember {
  user: string;
  role: ProjectRole;
  joinedAt: string;
  _id: string;
}

export interface ProjectCreatedBy {
  name: string;
  email: string;
  id: string;
}

export interface ProjectDetailsType {
  _id: string;
  id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  createdBy: ProjectCreatedBy;
  members: ProjectMember[];
  isActive: boolean;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

export interface TaskProject {
  _id: string;
  name: string;
  description: string;
}

export interface TaskCreatedBy {
  name: string;
  email: string;
  id: string;
}

export interface TaskDetailsType {
  _id: string;
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  deadline: string;
  projectId: TaskProject;
  assignedTo: string;
  createdBy: TaskCreatedBy;
  isActive: boolean;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

export interface PaginationInfo {
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}
