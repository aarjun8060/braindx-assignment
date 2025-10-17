import { fetchTaskList } from "@/actions";
import HeadingPage from "@/components/dashboard/header-title";
import { CreateTaskDialog } from "@/components/dashboard/dialogs/create-task";
import { TasksPageClient } from "@/components/dashboard/tasks-page-client";
import { RESPONSE_STATUS } from "@/constants";
import { TaskDetailsType } from "@/types";
import { redirect } from "next/navigation";

async function getTaskDetails(
  searchParams: { [key: string]: string | string[] | undefined }
) {
    const page = Number(searchParams.page) || 1;
    const pageSize = Number(searchParams.pageSize) || 10;
    const status = typeof searchParams.status === "string" ? searchParams.status : undefined;
    const priority = typeof searchParams.priority === "string" ? searchParams.priority : undefined;
    const search = typeof searchParams.search === "string" ? searchParams.search : undefined;
    const assignedTo = typeof searchParams.assignedTo === "string" ? searchParams.assignedTo : undefined;

    const response = await fetchTaskList({
      page,
      pageSize,
      status,
      priority,
      search,
      assignedTo,
    });

    if (!response) {
      throw new Error("Failed to fetch task details");
    }

    return response;
}

const DashboardTasksPage = async ({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) => {
  const resolvedSearchParams = await searchParams;
  const tasks = await getTaskDetails(resolvedSearchParams);
  console.log("tasks", tasks);
  if (tasks && tasks.status === RESPONSE_STATUS.unauthorized) {
    redirect("/auth");
  }
  const { data, paginator } = tasks.data;
  return (
    <div className="container mx-auto space-y-4">
      <HeadingPage
        heading="Tasks Page"
        desc="You can create, edit and delete your tasks here"
        BtnComponent={<CreateTaskDialog />}
      />

      <TasksPageClient 
        initialData={data as unknown as TaskDetailsType[]} 
        initialPaginator={paginator} 
      />
    </div>
  );
};

export default DashboardTasksPage;
