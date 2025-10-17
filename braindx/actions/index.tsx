'use server'
import { LS_KEY } from "@/constants";
import { PaginationInfo } from "@/types";
import { cookies } from "next/headers";

export type PaginatedResponse<T> = {
  status?: string;
  message?: string;
  data: { data: T[]; paginator: PaginationInfo };
};

export type PaginationParams = {
  page?: number;
  pageSize?: number;
  status?: string;
  search?: string;
  priority?: string;
  assignedTo?: string;
};

const baseUrl = "http:localhost:5000/api/v1/userapp";

// Client-side function for fetching projects (uses localStorage)
export const fetchProjectList = async (params?: PaginationParams) => {
  try {
 
    const cookieStore = await cookies();
    const token = cookieStore.get(LS_KEY.auth_token)?.value;
    // pagiantion
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append("page", params.page.toString());
    if (params?.pageSize) queryParams.append("pageSize", params.pageSize.toString());
    if (params?.status) queryParams.append("status", params.status.toString());
    if (params?.search) queryParams.append("search", params.search.toString());

    const response = await fetch(
      `${baseUrl}/projects${queryParams.toString() ? "?" + queryParams.toString() : ""}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
        next: {
          revalidate: 60, //
        },
      }
    );
    if (!response) {
      throw new Error("Failed to fetch project list");
    }

    const data = await response.json();
    console.log("data", data);
    return data;
  } catch (error) {
    console.error("Error fetching project list:", error);
    return [];
  }
};

export const fetchTaskList = async (params?: PaginationParams) => {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(LS_KEY.auth_token)?.value;

    // pagiantion
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append("page", params.page.toString());
    if (params?.pageSize) queryParams.append("pageSize", params.pageSize.toString());
    if (params?.status) queryParams.append("status", params.status.toString());
    if (params?.priority) queryParams.append("priority", params.priority.toString());
    if (params?.search) queryParams.append("search", params.search.toString());
    if (params?.assignedTo) queryParams.append("assignedTo", params.assignedTo.toString());

    const response = await fetch(
      `${baseUrl}/tasks${queryParams.toString() ? "?" + queryParams.toString() : ""}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
        next: {
          revalidate: 60,
        },
      }
    );
    if (!response) {
      throw new Error("Failed to fetch car list");
    }
    const data = await response.json();

    return data;
  } catch (error) {
    console.error("Error fetching car list:", error);
    return [];
  }
};

