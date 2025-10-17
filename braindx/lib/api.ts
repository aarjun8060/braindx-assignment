import { authService } from '@/utils/auth';
import { toast } from 'sonner';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

export interface Project {
  _id: string;
  name: string;
  description?: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'ON_HOLD' | 'CANCELLED';
  createdBy: string;
  members: Array<{
    user: {
      _id: string;
      name: string;
      email: string;
      role: string;
    };
    role: 'OWNER' | 'MANAGER' | 'EMPLOYEE';
    joinedAt: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

export interface Task {
  _id: string;
  title: string;
  description?: string;
  status: 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'COMPLETED' | 'CANCELLED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  deadline?: string;
  projectId: string;
  assignedTo?: {
    _id: string;
    name: string;
    email: string;
    role: string;
  };
  createdBy: {
    _id: string;
    name: string;
    email: string;
    role: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface Notification {
  _id: string;
  title: string;
  message: string;
  type: 'INFO' | 'WARNING' | 'SUCCESS' | 'ERROR';
  read: boolean;
  userId: string;
  taskId?: string;
  projectId?: string;
  createdAt: string;
}

export interface CreateProjectData {
  name: string;
  description?: string;
  members?: Array<{
    userId: string;
    role?: 'EMPLOYEE';
  }>;
}

export interface CreateTaskData {
  title: string;
  description?: string;
  priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  deadline?: string;
  projectId: string;
  assignedTo?: string;
}

export interface UpdateTaskData {
  title?: string;
  description?: string;
  status?: 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'COMPLETED' | 'CANCELLED';
  priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  deadline?: string;
  assignedTo?: string;
}

export interface Employee {
  id: string;
  name: string;
  email: string;
  role: string;
  phone?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// Project API functions
export const projectApi = {
  async create(data: CreateProjectData): Promise<Project> {
    const response = await authService.fetchWithAuth(`${API_BASE_URL}/api/v1/userapp/projects`, {
      method: 'POST',
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to create project');
    }

    const result = await response.json();
    return result.data;
  },

  async getAll(params?: {
    page?: number;
    limit?: number;
    status?: string;
    search?: string;
  }): Promise<{ data: Project[]; paginator: { page: number; limit: number; totalPages: number; totalDocs: number } }> {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.append('page', params.page.toString());
    if (params?.limit) searchParams.append('limit', params.limit.toString());
    if (params?.status) searchParams.append('status', params.status);
    if (params?.search) searchParams.append('search', params.search);

    const response = await authService.fetchWithAuth(
      `${API_BASE_URL}/api/v1/userapp/projects?${searchParams.toString()}`
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to fetch projects');
    }

    const  result = await response.json();
    return result.data;
  },

  async getById(projectId: string): Promise<Project> {
    const response = await authService.fetchWithAuth(
      `${API_BASE_URL}/userapp/projects/${projectId}`
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to fetch project');
    }

    const result = await response.json();
    return result.data;
  },

  async update(projectId: string, data: Partial<CreateProjectData>): Promise<Project> {
    const response = await authService.fetchWithAuth(
      `${API_BASE_URL}/userapp/projects/${projectId}`,
      {
        method: 'PUT',
        body: JSON.stringify(data),
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to update project');
    }

    const result = await response.json();
    return result.data;
  },

  async addMember(projectId: string, userId: string, role: string = 'MEMBER'): Promise<Project> {
    const response = await authService.fetchWithAuth(
      `${API_BASE_URL}/userapp/projects/${projectId}/members`,
      {
        method: 'POST',
        body: JSON.stringify({ userId, role }),
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to add member');
    }

    const result = await response.json();
    return result.data;
  },

  async removeMember(projectId: string, userId: string): Promise<Project> {
    const response = await authService.fetchWithAuth(
      `${API_BASE_URL}/userapp/projects/${projectId}/members/${userId}`,
      {
        method: 'DELETE',
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to remove member');
    }

    const result = await response.json();
    return result.data;
  },

  async delete(projectId: string): Promise<void> {
    const response = await authService.fetchWithAuth(
      `${API_BASE_URL}/userapp/projects/${projectId}`,
      {
        method: 'DELETE',
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to delete project');
    }
  },
};

// Employee API functions
export const employeeApi = {
  async getAll(): Promise<Employee[]> {
    const response = await authService.fetchWithAuth(`${API_BASE_URL}/api/v1/userapp/auth/get-employees`);
    const result = await response.json();
    console.log(result);
    if (!result) {
      toast.error(result.message || 'Failed to fetch employees');
      return [];
    }
    return result.data;
  },
}; 
// Task API functions
export const taskApi = {
  async create(data: CreateTaskData): Promise<Task> {
    const response = await authService.fetchWithAuth(`${API_BASE_URL}/api/v1/userapp/tasks`, {
      method: 'POST',
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to create task');
    }

    const result = await response.json();
    return result.data;
  },

  async getByProject(projectId: string, params?: {
    page?: number;
    limit?: number;
    status?: string;
    priority?: string;
    assignedTo?: string;
    search?: string;
  }): Promise<{ data: Task[]; paginator: { page: number; limit: number; totalPages: number; totalDocs: number } }> {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.append('page', params.page.toString());
    if (params?.limit) searchParams.append('limit', params.limit.toString());
    if (params?.status) searchParams.append('status', params.status);
    if (params?.priority) searchParams.append('priority', params.priority);
    if (params?.assignedTo) searchParams.append('assignedTo', params.assignedTo);
    if (params?.search) searchParams.append('search', params.search);

    const response = await authService.fetchWithAuth(
      `${API_BASE_URL}/userapp/tasks/project/${projectId}?${searchParams.toString()}`
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to fetch tasks');
    }

    return await response.json();
  },

  async getMyTasks(params?: {
    page?: number;
    limit?: number;
    status?: string;
    priority?: string;
    search?: string;
    assignedTo?: string;
  }): Promise<{ data: Task[]; paginator: { page: number; limit: number; totalPages: number; totalDocs: number } }> {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.append('page', params.page.toString());
    if (params?.limit) searchParams.append('limit', params.limit.toString());
    if (params?.status) searchParams.append('status', params.status);
    if (params?.priority) searchParams.append('priority', params.priority);
    if (params?.search) searchParams.append('search', params.search);
    if (params?.assignedTo) searchParams.append('assignedTo', params.assignedTo);

    const response = await authService.fetchWithAuth(
      `${API_BASE_URL}/userapp/tasks/my-tasks?${searchParams.toString()}`
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to fetch tasks');
    }

    return await response.json();
  },

  async getById(taskId: string): Promise<Task> {
    const response = await authService.fetchWithAuth(
      `${API_BASE_URL}/userapp/tasks/${taskId}`
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to fetch task');
    }

    const result = await response.json();
    return result.data;
  },

  async updateStatus(taskId: string, status: string, deadline?: string): Promise<Task> {
    const response = await authService.fetchWithAuth(
      `${API_BASE_URL}/api/v1/userapp/tasks/${taskId}/status`,
      {
        method: 'PUT',
        body: JSON.stringify({ status, deadline }),
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to update task status');
    }

    const result = await response.json();
    return result.data;
  },

  async update(taskId: string, data: UpdateTaskData): Promise<Task> {
    const response = await authService.fetchWithAuth(
      `${API_BASE_URL}/api/v1/userapp/tasks/${taskId}`,
      {
        method: 'PUT',
        body: JSON.stringify(data),
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to update task');
    }

    const result = await response.json();
    return result.data;
  },

  async delete(taskId: string): Promise<void> {
    const response = await authService.fetchWithAuth(
      `${API_BASE_URL}/userapp/tasks/${taskId}`,
      {
        method: 'DELETE',
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to delete task');
    }
  },
};

// Notification API functions
export const notificationApi = {
  async getAll(params?: {
    page?: number;
    limit?: number;
    read?: boolean;
  }): Promise<{ data: Notification[]; paginator: { page: number; limit: number; totalPages: number; totalDocs: number } }> {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.append('page', params.page.toString());
    if (params?.limit) searchParams.append('limit', params.limit.toString());
    if (params?.read !== undefined) searchParams.append('read', params.read.toString());

    const response = await authService.fetchWithAuth(
      `${API_BASE_URL}/api/v1/userapp/notifications?${searchParams.toString()}`
    );
const result = await response.json();
    if (!result) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to fetch notifications');
    }

    return result.data;
  },

  async getUnreadCount(): Promise<{ count: number }> {
    const response = await authService.fetchWithAuth(
      `${API_BASE_URL}/api/v1/userapp/notifications/unread-count`
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to fetch unread count');
    }

    const result = await response.json();
    return result.data;
  },

  async markAsRead(notificationId: string): Promise<Notification> {
    const response = await authService.fetchWithAuth(
      `${API_BASE_URL}/api/v1/userapp/notifications/${notificationId}/read`,
      {
        method: 'PUT',
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to mark notification as read');
    }

    const result = await response.json();
    return result.data;
  },

  async markAllAsRead(): Promise<void> {
    const response = await authService.fetchWithAuth(
      `${API_BASE_URL}/api/v1/userapp/notifications/read-all`,
      {
        method: 'PUT',
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to mark all notifications as read');
    }
  },

  async delete(notificationId: string): Promise<void> {
    const response = await authService.fetchWithAuth(
      `${API_BASE_URL}/api/v1/userapp/notifications/${notificationId}`,
      {
        method: 'DELETE',
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to delete notification');
    }
  },
};
