import z from "zod";

export type TaskStatus = "PENDING" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";
export type TaskPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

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

export const taskDetailsSchema = z.object({
  _id: z.string(),
  id: z.string(),
  title: z.string().min(2).max(100),
  description: z.string().min(10).max(1000),
  status: z.enum(["PENDING", "IN_PROGRESS", "COMPLETED", "CANCELLED"]),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]),
  deadline: z.string(),
  projectId: z.object({
    _id: z.string(),
    name: z.string(),
    description: z.string(),
  }),
  assignedTo: z.string(),
  createdBy: z.object({
    name: z.string(),
    email: z.string(),
    id: z.string(),
  }),
  isActive: z.boolean(),
  isDeleted: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
  __v: z.number(),
});
