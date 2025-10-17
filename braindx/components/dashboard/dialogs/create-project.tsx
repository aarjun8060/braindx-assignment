"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { PlusIcon, Users, X } from "lucide-react";
import { toast } from "sonner";
import { projectApi, employeeApi, Employee } from "@/lib/api";

// Project creation schema
const createProjectSchema = z.object({
  name: z.string().min(2, "Project name must be at least 2 characters").max(100, "Project name must be less than 100 characters"),
  description: z.string().min(10, "Description must be at least 10 characters").max(1000, "Description must be less than 1000 characters"),
  members: z.array(z.object({
    userId: z.string(),
    role: z.enum(["EMPLOYEE"]),
  })).optional(),
});

type CreateProjectFormData = z.infer<typeof createProjectSchema>;

export function CreateProjectDialog() {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedEmployees, setSelectedEmployees] = useState<Array<{userId: string, role: string, name: string}>>([]);
  const [loadingEmployees, setLoadingEmployees] = useState(false);

  const form = useForm<CreateProjectFormData>({
    resolver: zodResolver(createProjectSchema),
    defaultValues: {
      name: "",
      description: "",
      members: [],
    },
  });

  // Fetch employees when dialog opens
  useEffect(() => {
    if (open) {
      fetchEmployees();
    }
  }, [open]);

  const fetchEmployees = async () => {
    try {
      setLoadingEmployees(true);
      const employeesData = await employeeApi.getAll();
      console.log(employeesData);
      setEmployees(employeesData);
    } catch (error) {
      console.error("Error fetching employees:", error);
      toast.error("Failed to load employees");
    } finally {
      setLoadingEmployees(false);
    }
  };

  const handleEmployeeToggle = (employee: Employee, checked: boolean) => {
    if (checked) {
        setSelectedEmployees(prev => [...prev, {
          userId: employee.id,
          role: 'EMPLOYEE',
          name: employee.name
        }]);
    } else {
      setSelectedEmployees(prev => prev.filter(emp => emp.userId !== employee.id));
    }
  };

  const removeEmployee = (userId: string) => {
    setSelectedEmployees(prev => prev.filter(emp => emp.userId !== userId));
  };

  const onSubmit = async (data: CreateProjectFormData) => {
    try {
      setIsLoading(true);
      
      // Prepare project data with selected members
      const projectData = {
        name: data.name,
        description: data.description,
        members: selectedEmployees.map(emp => ({
          userId: emp.userId,
          role: emp.role as "EMPLOYEE"
        }))
      };

      // Call the API to create project
      await projectApi.create(projectData);
      
      toast.success("Project created successfully!");
      form.reset();
      setSelectedEmployees([]);
      setOpen(false);
      
    } catch (error) {
      console.error("Error creating project:", error);
      toast.error("Failed to create project. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="flex items-center gap-2">
          <PlusIcon className="h-4 w-4" />
          Create Project
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Project</DialogTitle>
          <DialogDescription>
            Create a new project to organize your work and collaborate with your team.
          </DialogDescription>
        </DialogHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Project Name</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Enter project name" 
                      {...field} 
                      disabled={isLoading}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Enter project description"
                      className="min-h-[100px]"
                      {...field}
                      disabled={isLoading}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Employee Selection Section */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                <FormLabel>Assign Team Members</FormLabel>
              </div>
              
              {loadingEmployees ? (
                <div className="text-sm text-muted-foreground">Loading employees...</div>
              ) : (
                <div className="space-y-3 max-h-[200px] overflow-y-auto border rounded-md p-3">
                  {employees.map((employee) => (
                    <div key={employee.id} className="flex items-center justify-between space-x-2">
                      <div className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          id={employee.id}
                          checked={selectedEmployees.some(emp => emp.userId === employee.id)}
                          onChange={(e) => handleEmployeeToggle(employee, e.target.checked)}
                          disabled={isLoading}
                          className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                        />
                        <label
                          htmlFor={employee.id}
                          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                        >
                          <div className="font-medium">{employee.name}</div>
                          <div className="text-xs text-muted-foreground">{employee.email}</div>
                        </label>
                      </div>
                    
                    </div>
                  ))}
                </div>
              )}

              {/* Selected Employees Summary */}
              {selectedEmployees.length > 0 && (
                <div className="space-y-2">
                  <div className="text-sm font-medium">Selected Members:</div>
                  <div className="space-y-1">
                    {selectedEmployees.map((emp) => (
                      <div key={emp.userId} className="flex items-center justify-between bg-muted p-2 rounded-md">
                        <div className="text-sm">
                          <span className="font-medium">{emp.name}</span>
                          <span className="text-muted-foreground ml-2">({emp.role})</span>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeEmployee(emp.userId)}
                          disabled={isLoading}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            
            <DialogFooter>
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setOpen(false)}
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? "Creating..." : "Create Project"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}