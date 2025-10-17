"use client";

import { ColumnDef } from "@tanstack/react-table";
import { DragHandle } from "./data-table";
import { Badge } from "@/components/ui/badge";
import { IconLoader, IconXboxXFilled, IconClock, IconCheck, IconAlertTriangle, IconFlag } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { ProjectDetailsType, TaskDetailsType } from "@/types";
import { taskApi } from "@/lib/api";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

// Editable Status Component
const EditableStatus = ({ task, onUpdate }: { task: TaskDetailsType; onUpdate: () => void }) => {
  const [isUpdating, setIsUpdating] = useState(false);

  const handleStatusChange = async (newStatus: string) => {
    if (newStatus === task.status) return;
    
    try {
      setIsUpdating(true);
      await taskApi.updateStatus(task._id, newStatus);
      
      // The real-time notification will be handled by the backend
      // and will trigger updates in other clients
      toast.success(`Task status updated to ${newStatus}!`);
      onUpdate();
    } catch (error) {
      console.error("Error updating status:", error);
      toast.error("Failed to update status");
    } finally {
      setIsUpdating(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return <IconCheck className="w-3 h-3 mr-1" />;
      case "IN_PROGRESS":
        return <IconLoader className="w-3 h-3 mr-1 animate-spin" />;
      case "PENDING":
        return <IconClock className="w-3 h-3 mr-1" />;
      case "ON_HOLD":
        return <IconClock className="w-3 h-3 mr-1" />;
      case "CANCELLED":
        return <IconXboxXFilled className="w-3 h-3 mr-1" />;
      default:
        return null;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return "text-green-600 border-green-200 bg-green-50 dark:text-green-400 dark:border-green-800 dark:bg-green-950";
      case "IN_PROGRESS":
        return "text-blue-600 border-blue-200 bg-blue-50 dark:text-blue-400 dark:border-blue-800 dark:bg-blue-950";
      case "PENDING":
        return "text-yellow-600 border-yellow-200 bg-yellow-50 dark:text-yellow-400 dark:border-yellow-800 dark:bg-yellow-950";
      case "ON_HOLD":
        return "text-orange-600 border-orange-200 bg-orange-50 dark:text-orange-400 dark:border-orange-800 dark:bg-orange-950";
      case "CANCELLED":
        return "text-red-600 border-red-200 bg-red-50 dark:text-red-400 dark:border-red-800 dark:bg-red-950";
      default:
        return "";
    }
  };

  return (
    <Select
      value={task.status}
      onValueChange={handleStatusChange}
      disabled={isUpdating}
    >
      <SelectTrigger className="w-auto h-auto p-0 border-none bg-transparent">
        <SelectValue>
          <Badge 
            variant="outline" 
            className={`px-1.5 ${getStatusColor(task.status)}`}
          >
            {getStatusIcon(task.status)}
            {task.status}
          </Badge>
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="PENDING">Pending</SelectItem>
        <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
        <SelectItem value="COMPLETED">Completed</SelectItem>
        <SelectItem value="ON_HOLD">On Hold</SelectItem>
        <SelectItem value="CANCELLED">Cancelled</SelectItem>
      </SelectContent>
    </Select>
  );
};

// Editable Deadline Component
const EditableDeadline = ({ task, onUpdate }: { task: TaskDetailsType; onUpdate: () => void }) => {
  const [isUpdating, setIsUpdating] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(
    task.deadline ? new Date(task.deadline) : undefined
  );

  const handleDateChange = async (date: Date | undefined) => {
    if (!date) return;
    
    try {
      setIsUpdating(true);
      await taskApi.update(task._id, { deadline: date.toISOString() });
      setSelectedDate(date);
      toast.success("Deadline updated successfully!");
      onUpdate();
    } catch (error) {
      console.error("Error updating deadline:", error);
      toast.error("Failed to update deadline");
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            "w-auto h-auto p-1 border-none bg-transparent hover:bg-muted",
            !selectedDate && "text-muted-foreground"
          )}
          disabled={isUpdating}
        >
          <Badge variant="outline" className="text-muted-foreground px-1.5 text-right">
            {selectedDate ? format(selectedDate, "MMM dd, yyyy") : "No deadline"}
          </Badge>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          selected={selectedDate}
          onSelect={handleDateChange}
          disabled={(date) =>
            date < new Date(new Date().setHours(0, 0, 0, 0))
          }
          initialFocus
        />
      </PopoverContent>
    </Popover>
  );
};

// Project columns for displaying project data
export const projectColumns: ColumnDef<ProjectDetailsType>[] = [
  {
    id: "drag",
    header: () => null,
    cell: ({ row }) => <DragHandle id={row.original._id} />,
    enableHiding: true,
  },
  {
    accessorKey: "name",
    header: ({ column }) => {
      return (
        <div className="flex items-center space-x-2">
          <span>Project Name</span>
          <div className="relative">
            <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 text-muted-foreground h-3 w-3" />
            <Input
              placeholder="Search..."
              value={(column.getFilterValue() as string) ?? ""}
              onChange={(event) => column.setFilterValue(event.target.value)}
              className="h-6 w-32 text-xs pl-6"
            />
          </div>
        </div>
      );
    },
    enableHiding: true,
    cell: ({ row }) => (
      <>
        <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
          {row.original.name}
        </div>
        <span className="text-xs text-muted-foreground">
          {row.original.description?.length > 50 ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="link" className="p-0 h-auto text-xs">
                  {row.original.description.slice(0, 50)}...
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>{row.original.description}</p>
              </TooltipContent>
            </Tooltip>
          ) : (
            row.original.description
          )}
        </span>
      </>
    ),
  },
  {
    accessorKey: "_id",
    header: "Project ID",
    cell: ({ row }) => (
      <div className="">
        <Badge variant="outline" className="text-muted-foreground px-1.5">
          {row.original._id.slice(-8)}
        </Badge>
      </div>
    ),
    enableHiding: true,
  },
  {
    accessorKey: "status",
    header: ({ column }) => {
      return (
        <div className="flex items-center space-x-2">
          <span>Status</span>
          <Select
            value={(column.getFilterValue() as string) ?? "all"}
            onValueChange={(value) => {
              column.setFilterValue(value === "all" ? "" : value);
            }}
          >
            <SelectTrigger className="h-6 w-24 text-xs">
              <SelectValue placeholder="All" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="PENDING">Pending</SelectItem>
              <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
              <SelectItem value="COMPLETED">Completed</SelectItem>
              <SelectItem value="ON_HOLD">On Hold</SelectItem>
              <SelectItem value="CANCELLED">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>
      );
    },
    cell: ({ row }) => (
      <Badge 
        variant="outline" 
        className={`px-1.5 ${
          row.original.status === "COMPLETED" 
            ? "text-green-600 border-green-200 bg-green-50 dark:text-green-400 dark:border-green-800 dark:bg-green-950"
            : row.original.status === "IN_PROGRESS"
            ? "text-blue-600 border-blue-200 bg-blue-50 dark:text-blue-400 dark:border-blue-800 dark:bg-blue-950"
            : row.original.status === "PENDING"
            ? "text-yellow-600 border-yellow-200 bg-yellow-50 dark:text-yellow-400 dark:border-yellow-800 dark:bg-yellow-950"
            : row.original.status === "ON_HOLD"
            ? "text-orange-600 border-orange-200 bg-orange-50 dark:text-orange-400 dark:border-orange-800 dark:bg-orange-950"
            : "text-red-600 border-red-200 bg-red-50 dark:text-red-400 dark:border-red-800 dark:bg-red-950"
        }`}
      >
        {row.original.status === "COMPLETED" && (
          <IconCheck className="w-3 h-3 mr-1" />
        )}
        {row.original.status === "IN_PROGRESS" && (
          <IconLoader className="w-3 h-3 mr-1 animate-spin" />
        )}
        {row.original.status === "PENDING" && (
          <IconClock className="w-3 h-3 mr-1" />
        )}
        {row.original.status === "ON_HOLD" && (
          <IconClock className="w-3 h-3 mr-1" />
        )}
        {row.original.status === "CANCELLED" && (
          <IconXboxXFilled className="w-3 h-3 mr-1" />
        )}
        {row.original.status}
      </Badge>
    ),
    enableHiding: true,
  },
  {
    accessorKey: "createdBy",
    header: "Created By",
    cell: ({ row }) => (
      <div className="text-sm">
        <div className="font-medium text-gray-900 dark:text-gray-100">
          {row.original.createdBy.name}
        </div>
        <div className="text-xs text-muted-foreground">
          {row.original.createdBy.email}
        </div>
      </div>
    ),
    enableHiding: true,
  },
  {
    accessorKey: "createdAt",
    header: "Created At",
    cell: ({ row }) => (
      <div className="">
        <Badge variant="outline" className="text-muted-foreground px-1.5 text-right">
          {new Date(row.original.createdAt).toLocaleDateString()}
        </Badge>
      </div>
    ),
    enableHiding: true,
  },
  // {
  //   id: "actions",
  //   header: "Actions",
  //   cell: () => (
  //     <div className="flex gap-2">
  //       <Button variant="outline" size="sm">
  //         View
  //       </Button>
  //       <Button variant="outline" size="sm">
  //         Edit
  //       </Button>
  //     </div>
  //   ),
  // },
];

// Task columns for displaying task data
export const taskColumns = (onUpdate?: () => void): ColumnDef<TaskDetailsType>[] => [
  {
    id: "drag",
    header: () => null,
    cell: ({ row }) => <DragHandle id={row.original._id} />,
    enableHiding: true,
  },
  {
    accessorKey: "title",
    header: ({ column }) => {
      return (
        <div className="flex items-center space-x-2">
          <span>Task Title</span>
          <div className="relative">
            <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 text-muted-foreground h-3 w-3" />
            <Input
              placeholder="Search..."
              value={(column.getFilterValue() as string) ?? ""}
              onChange={(event) => column.setFilterValue(event.target.value)}
              className="h-6 w-32 text-xs pl-6"
            />
          </div>
        </div>
      );
    },
    enableHiding: true,
    cell: ({ row }) => (
      <>
        <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
          {row.original.title}
        </div>
        <span className="text-xs text-muted-foreground">
          {row.original.description?.length > 50 ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="link" className="p-0 h-auto text-xs">
                  {row.original.description.slice(0, 30)}...
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>{row.original.description}</p>
              </TooltipContent>
            </Tooltip>
          ) : (
            row.original.description
          )}
        </span>
      </>
    ),
  },
  {
    accessorKey: "_id",
    header: "Task ID",
    cell: ({ row }) => (
      <div className="">
        <Badge variant="outline" className="text-muted-foreground px-1.5">
          {row.original._id.slice(-8)}
        </Badge>
      </div>
    ),
    enableHiding: true,
  },
  {
    accessorKey: "status",
    header: ({ column }) => {
      return (
        <div className="flex items-center space-x-2">
          <span>Status</span>
          <Select
            value={(column.getFilterValue() as string) ?? "all"}
            onValueChange={(value) => column.setFilterValue(value === "all" ? "" : value)}
          >
            <SelectTrigger className="h-6 w-24 text-xs">
              <SelectValue placeholder="All" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="PENDING">Pending</SelectItem>
              <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
              <SelectItem value="COMPLETED">Completed</SelectItem>
              <SelectItem value="ON_HOLD">On Hold</SelectItem>
              <SelectItem value="CANCELLED">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>
      );
    },
    cell: ({ row }) => (
      <EditableStatus task={row.original} onUpdate={onUpdate || (() => {})} />
    ),
    enableHiding: true,
  },
  {
    accessorKey: "priority",
    header: ({ column }) => {
      return (
        <div className="flex items-center space-x-2">
          <span>Priority</span>
          <Select
            value={(column.getFilterValue() as string) ?? "all"}
            onValueChange={(value) => column.setFilterValue(value === "all" ? "" : value)}
          >
            <SelectTrigger className="h-6 w-20 text-xs">
              <SelectValue placeholder="All" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="LOW">Low</SelectItem>
              <SelectItem value="MEDIUM">Medium</SelectItem>
              <SelectItem value="HIGH">High</SelectItem>
              <SelectItem value="URGENT">Urgent</SelectItem>
            </SelectContent>
          </Select>
        </div>
      );
    },
    cell: ({ row }) => (
      <Badge 
        variant="outline" 
        className={`px-1.5 ${
          row.original.priority === "URGENT" 
            ? "text-red-600 border-red-200 bg-red-50 dark:text-red-400 dark:border-red-800 dark:bg-red-950"
            : row.original.priority === "HIGH"
            ? "text-orange-600 border-orange-200 bg-orange-50 dark:text-orange-400 dark:border-orange-800 dark:bg-orange-950"
            : row.original.priority === "MEDIUM"
            ? "text-yellow-600 border-yellow-200 bg-yellow-50 dark:text-yellow-400 dark:border-yellow-800 dark:bg-yellow-950"
            : "text-green-600 border-green-200 bg-green-50 dark:text-green-400 dark:border-green-800 dark:bg-green-950"
        }`}
      >
        {row.original.priority === "URGENT" && (
          <IconAlertTriangle className="w-3 h-3 mr-1" />
        )}
        {row.original.priority === "HIGH" && (
          <IconFlag className="w-3 h-3 mr-1" />
        )}
        {row.original.priority === "MEDIUM" && (
          <IconFlag className="w-3 h-3 mr-1" />
        )}
        {row.original.priority === "LOW" && (
          <IconFlag className="w-3 h-3 mr-1" />
        )}
        {row.original.priority}
      </Badge>
    ),
    enableHiding: true,
  },
  {
    accessorKey: "projectId",
    header: "Project",
    cell: ({ row }) => (
      <div className="text-sm">
        <div className="font-medium text-gray-900 dark:text-gray-100">
          {row.original.projectId.name}
        </div>
        <div className="text-xs text-muted-foreground">
          {row.original.projectId.description?.slice(0, 30)}...
        </div>
      </div>
    ),
    enableHiding: true,
  },
  {
    accessorKey: "deadline",
    header: "Deadline",
    cell: ({ row }) => (
      <EditableDeadline task={row.original} onUpdate={onUpdate || (() => {})} />
    ),
    enableHiding: true,
  },
  {
    accessorKey: "createdBy",
    header: "Created By",
    cell: ({ row }) => (
      <div className="text-sm">
        <div className="font-medium text-gray-900 dark:text-gray-100">
          {row.original.createdBy.name}
        </div>
        <div className="text-xs text-muted-foreground">
          {row.original.createdBy.email}
        </div>
      </div>
    ),
    enableHiding: true,
  },
  {
    accessorKey: "createdAt",
    header: "Created At",
    cell: ({ row }) => (
      <div className="">
        <Badge variant="outline" className="text-muted-foreground px-1.5 text-right">
          {new Date(row.original.createdAt).toLocaleDateString()}
        </Badge>
      </div>
    ),
    enableHiding: true,
  },
];