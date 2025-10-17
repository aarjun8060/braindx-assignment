'use client'
import { BackgroundBeamsWithCollision } from "@/components/ui/background-beams-with-collision";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FolderOpen, CheckSquare } from "lucide-react";
import Link from "next/link";

const AdminDashboardPage = () => {
  return (
    <BackgroundBeamsWithCollision className="flex flex-col h-full px-4">
      <div className="text-center py-8">
        <div className="bg-clip-text text-transparent bg-no-repeat bg-gradient-to-r from-purple-500 via-violet-500 to-pink-500 text-6xl mb-4">
          <span className="text-7xl">BrainyDX</span>
        </div>
        
        <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto mb-12">
          Streamline your workflow with intelligent project creation and comprehensive task management. 
          Organize, track, and collaborate efficiently to bring your ideas to life.
        </p>
        
        <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          <Card className="hover:shadow-lg transition-shadow duration-300">
            <CardHeader className="text-center">
              <FolderOpen className="h-12 w-12 mx-auto mb-4 text-blue-600" />
              <CardTitle className="text-2xl">Projects</CardTitle>
              <CardDescription>
                Create and manage your projects with ease. Organize your work and track progress.
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <Link href="/dashboard/projects">
                <Button className="w-full">
                  View Projects
                </Button>
              </Link>
            </CardContent>
          </Card>
          
          <Card className="hover:shadow-lg transition-shadow duration-300">
            <CardHeader className="text-center">
              <CheckSquare className="h-12 w-12 mx-auto mb-4 text-green-600" />
              <CardTitle className="text-2xl">Tasks</CardTitle>
              <CardDescription>
                Manage your tasks efficiently. Track progress, set deadlines, and stay organized.
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <Link href="/dashboard/tasks">
                <Button className="w-full"  >
                  View Tasks
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </BackgroundBeamsWithCollision>
  );
};

export default AdminDashboardPage;
