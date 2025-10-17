"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SearchFilterBar, FilterState } from "@/components/dashboard/search-filter-bar";
import { DataTable } from "@/components/dashboard/table/data-table";
import { projectColumns } from "@/components/dashboard/table/column";
import { ProjectDetailsType } from "@/types";
import { Project, projectApi } from "@/lib/api";
import { toast } from "sonner";
import { ColumnDef } from "@tanstack/react-table";

interface ProjectsPageClientProps {
  initialData: ProjectDetailsType[];
  initialPaginator: any;
}

export function ProjectsPageClient({ initialData, initialPaginator }: ProjectsPageClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [data, setData] = useState<ProjectDetailsType[]>(initialData);
  const [paginator, setPaginator] = useState(initialPaginator);
  const [loading, setLoading] = useState(false);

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
      router.push(`/dashboard/projects?${params.toString()}`);
      
      // Fetch new data
      const response = await projectApi.getAll({
        page: 1,
        limit: paginator.limit,
        ...filters,
      });
      if(response.data && Array.isArray(response.data)) {
        setData(response.data as unknown as ProjectDetailsType[]);
        setPaginator(response.paginator);
      }
    } catch (error) {
      console.error("Failed to fetch projects:", error);
      toast.error("Failed to fetch projects");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto space-y-4">
      <SearchFilterBar
        onFiltersChange={handleFiltersChange}
        showPriorityFilter={false}
        showAssignedToFilter={false}
        placeholder="Search projects by name or description..."
      />
      
      <DataTable
        columns={projectColumns as ColumnDef<ProjectDetailsType>[]}
        data={data}
        tableName="Projects table"
        pagination={paginator}
      />
    </div>
  );
}
