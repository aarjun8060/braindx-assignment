import z from "zod";

export type ProjectStatus = "PENDING" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";
export type ProjectRole = "OWNER" | "MANAGER" | "MEMBER";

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

export const projectDetailsSchema = z.object({
  _id: z.string(),
  name: z.string().min(2).max(100),
  description: z.string().min(10).max(1000),
  status: z.enum(["PENDING", "IN_PROGRESS", "COMPLETED", "CANCELLED"]),
  createdBy: z.object({
    name: z.string(),
    email: z.string().email(),
    id: z.string(),
  }),
  members: z.array(z.object({
    user: z.string(),
    role: z.enum(["OWNER", "MANAGER", "MEMBER"]),
    joinedAt: z.string(),
    _id: z.string(),
  })),
  isActive: z.boolean(),
  isDeleted: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
  __v: z.number(),
});
