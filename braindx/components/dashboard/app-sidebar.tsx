"use client";

import * as React from "react";
import { NavMain } from "@/components/dashboard/nav-main";
import { NavUser } from "@/components/dashboard/nav-user";
import { 
  Brain,
  Search, 
  Settings, 
  SquarePen 
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { RealtimeNotificationToast } from "./realtime-notification-toast";
 
const data = {
  user: {
    name: "John Doe",
    email: "john.doe@example.com",
    avatar: "", // /logo.svg
  },
  navMain: [
    {
      title: "Projects",
      url: "/dashboard/projects",
      icon: SquarePen,
    },
    {
      title: "Tasks",
      url: "/dashboard/tasks",
      icon: Search,
      key: "F"
    },
    {
      title: "Settings",
      url: "/dashboard/settings",
      icon: Settings,
    }
  ],
};

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar variant="inset" collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <a href="/dashboard" className="flex items-center gap-2">
                <div className="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg">
                  <Brain className="size-4" />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="text-xl font-bold text-primary">BrainyDX</span>
                </div>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={data.user} />
      </SidebarFooter>
      
      <RealtimeNotificationToast />
    </Sidebar>
  );
}
