"use client";

import { useState, useEffect } from "react";
import { taskColumns } from "@/components/dashboard/table/column";
import { DataTable } from "@/components/dashboard/table/data-table";
import { TaskDetailsType } from "@/types";
import { useRealtimeNotifications } from "@/hooks/use-realtime";

interface TasksTableProps {
  data: TaskDetailsType[];
  paginator: any;
}

export function TasksTable({ data, paginator }: TasksTableProps) {
  const [refreshKey, setRefreshKey] = useState(0);
  const [tasks, setTasks] = useState<TaskDetailsType[]>(data);
  const { isConnected } = useRealtimeNotifications();

  // Listen for real-time task status updates
  useEffect(() => {
    const handleTaskStatusUpdate = (event: CustomEvent) => {
      const update = event.detail;
      
      // Update the task in the local state
      setTasks(prevTasks => 
        prevTasks.map(task => 
          task._id === update.taskId 
            ? { ...task, status: update.newStatus }
            : task
        )
      );
      
      // Trigger a refresh to get updated data from server
      setRefreshKey(prev => prev + 1);
    };

    window.addEventListener('realtime-task-status-update', handleTaskStatusUpdate as EventListener);
    
    return () => {
      window.removeEventListener('realtime-task-status-update', handleTaskStatusUpdate as EventListener);
    };
  }, []);

  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1);
    // Force a page refresh to get updated data
    window.location.reload();
  };

  return (
    <div className="space-y-4">
      {/* Connection Status Indicator */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className={`h-2 w-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
          <span className="text-sm text-muted-foreground">
            {isConnected ? 'Real-time updates enabled' : 'Real-time updates disabled'}
          </span>
        </div>
      </div>
      
      <DataTable
        key={refreshKey}
        columns={taskColumns(handleRefresh)}
        data={tasks}
        tableName="Tasks table"
        pagination={paginator}
      />
    </div>
  );
}
