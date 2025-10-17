"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SearchFilterBar, FilterState } from "@/components/dashboard/search-filter-bar";
import { TasksTable } from "@/components/dashboard/tasks-table";
import { TaskDetailsType } from "@/types";
import { taskApi, employeeApi } from "@/lib/api";
import { toast } from "sonner";

interface TasksPageClientProps {
  initialData: TaskDetailsType[];
  initialPaginator: any;
}

export function TasksPageClient({ initialData, initialPaginator }: TasksPageClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [data, setData] = useState<TaskDetailsType[]>(initialData);
  const [paginator, setPaginator] = useState(initialPaginator);
  const [loading, setLoading] = useState(false);
  const [employees, setEmployees] = useState<Array<{ _id: string; name: string; email: string }>>([]);

  // Load employees for filter
  useEffect(() => {
    const loadEmployees = async () => {
      try {
        const employeesData = await employeeApi.getAll();
        setEmployees(employeesData);
      } catch (error) {
        console.error("Failed to load employees:", error);
      }
    };
    loadEmployees();
  }, []);

  const handleFiltersChange = async (filters: FilterState) => {
    setLoading(true);
    try {
      const params = new URLSearchParams(searchParams.toString());
      
      // Update URL parameters
      Object.entries(filters).forEach(([key, value]) => {
        if (value) {
          params.set(key, value);
        } else {
          params.delete(key);
        }
      });
      
      // Reset to page 1 when filters change
      params.set('page', '1');
      
      // Update URL
      router.push(`/dashboard/tasks?${params.toString()}`);
      
      // Fetch new data
      const response = await taskApi.getMyTasks({
        page: 1,
        limit: paginator.limit,
        ...filters,
      });
      
      setData(response.data);
      setPaginator(response.paginator);
    } catch (error) {
      console.error("Failed to fetch tasks:", error);
      toast.error("Failed to fetch tasks");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <SearchFilterBar
        onFiltersChange={handleFiltersChange}
        employees={employees}
        placeholder="Search tasks by title or description..."
      />
      
      <TasksTable 
        data={data} 
        paginator={paginator} 
      />
    </div>
  );
}
