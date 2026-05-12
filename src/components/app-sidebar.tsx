'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
} from '@/components/ui/sidebar';
import { Logo } from './logo';
import { Wand2, UserCircle, Settings, ClipboardList, FolderKanban, ListChecks, CalendarDays, MessageSquare, LogOut, Cloud } from 'lucide-react';
import { Separator } from './ui/separator';
import { Button } from './ui/button';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { useAuth } from '@/hooks/useAuth';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"


export function AppSidebar() {
  const pathname = usePathname();
  const { user, logOut } = useAuth();

  const menuItems = [
    {
      href: '/dashboard',
      label: 'To-Do',
      icon: ListChecks,
    },
    {
      href: '/projects',
      label: 'Dashboard',
      icon: FolderKanban,
    },
    {
      href: '/task-management',
      label: 'Task Management',
      icon: ClipboardList,
    },
    {
      href: '/availability',
      label: 'Availability',
      icon: CalendarDays,
    },
    {
      href: '/ai-scheduler',
      label: 'AI',
      icon: Wand2,
    },
    {
        href: '/chatbot',
        label: 'Chatbot',
        icon: MessageSquare,
    },
    {
        href: '/puter-hosting',
        label: 'Puter Hosting',
        icon: Cloud,
    }
  ];

  return (
    <>
      <SidebarHeader>
        <Logo />
      </SidebarHeader>
      <SidebarMenu className="flex-1">
        {menuItems.map((item) => (
          <SidebarMenuItem key={item.href}>
            <SidebarMenuButton
              asChild
              isActive={pathname === item.href || (item.href === '/projects' && pathname.startsWith('/projects/'))}
              tooltip={{ children: item.label }}
            >
              <Link href={item.href}>
                <item.icon />
                <span>{item.label}</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
      <SidebarFooter>
        <Separator className="my-2" />
         <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted cursor-pointer">
                    <Avatar>
                        <AvatarImage src={user?.photoURL || "https://placehold.co/40x40.png"} alt="User Avatar" data-ai-hint="user avatar" />
                        <AvatarFallback>{user?.displayName?.charAt(0) || 'U'}</AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col text-sm overflow-hidden">
                        <span className="font-medium truncate">{user?.displayName || 'User'}</span>
                        <span className="text-muted-foreground truncate">{user?.email}</span>
                    </div>
                </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56 mb-2" side="top">
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                    <Link href="/settings">
                        <Settings className="mr-2 h-4 w-4" />
                        <span>Settings</span>
                    </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={logOut} className="text-destructive focus:bg-destructive/10 focus:text-destructive">
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Sign Out</span>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
      </SidebarFooter>
    </>
  );
}
