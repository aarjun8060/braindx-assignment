import { fetchProjectList, PaginatedResponse } from "@/actions";
import { CreateProjectDialog } from "@/components/dashboard/dialogs/create-project";
import HeadingPage from "@/components/dashboard/header-title";
import { ProjectsPageClient } from "@/components/dashboard/projects-page-client";
import { RESPONSE_STATUS } from "@/constants";
import { ProjectDetailsType } from "@/types";
import { redirect } from "next/navigation";

async function getProjectDetails({
  searchParams,
}: {
  searchParams: Promise<{[key: string]: string | string[] | undefined }>;
}): Promise<PaginatedResponse<ProjectDetailsType>> {
  const searchobj = await searchParams;
  const page = (searchobj && Number(searchobj.page)) || 1;
  const pageSize = (searchobj && Number(searchobj.pageSize)) || 10;
  const status = searchobj && typeof searchobj.status === "string" ? searchobj.status : undefined;
  const search = searchobj && typeof searchobj.search === "string" ? searchobj.search : undefined;
  const response = await fetchProjectList({
    page,
    pageSize,
    status,
    search,
  });
  if (!response) {
    throw new Error("Failed to fetch project details");
  }
  return response || [];
}

const AdminDashboardPage = async ({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) => {
  const projectDetails = await getProjectDetails({searchParams});
  console.log("project",projectDetails);
  if (projectDetails && projectDetails.status === RESPONSE_STATUS.unauthorized) {
    redirect("/auth");
  }
  const { data, paginator } = projectDetails.data;
  
  return (
    <div className="container mx-auto space-y-4">
      <HeadingPage
        heading="Your Project page"
        desc="you can create, edit and delete your projects here"
        BtnComponent={<CreateProjectDialog />}
      />

      <ProjectsPageClient 
        initialData={data as unknown as ProjectDetailsType[]} 
        initialPaginator={paginator} 
      />
    </div>
  );
};

export default AdminDashboardPage;
