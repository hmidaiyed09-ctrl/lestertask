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
import { Wand2, UserCircle, Settings, ClipboardList, FolderKanban, ListChecks, CalendarDays, MessageSquare, LogOut } from 'lucide-react';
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
      hoverColor: 'hover:bg-blue-100 hover:text-blue-700 dark:hover:bg-blue-900/20 dark:hover:text-blue-300',
    },
    {
      href: '/projects',
      label: 'Dashboard',
      icon: FolderKanban,
      hoverColor: 'hover:bg-green-100 hover:text-green-700 dark:hover:bg-green-900/20 dark:hover:text-green-300',
    },
    {
      href: '/task-management',
      label: 'Task Management',
      icon: ClipboardList,
      hoverColor: 'hover:bg-purple-100 hover:text-purple-700 dark:hover:bg-purple-900/20 dark:hover:text-purple-300',
    },
    {
      href: '/availability',
      label: 'Availability',
      icon: CalendarDays,
      hoverColor: 'hover:bg-orange-100 hover:text-orange-700 dark:hover:bg-orange-900/20 dark:hover:text-orange-300',
    },
    {
      href: '/ai-scheduler',
      label: 'AI',
      icon: Wand2,
      hoverColor: 'hover:bg-teal-100 hover:text-teal-700 dark:hover:bg-teal-900/20 dark:hover:text-teal-300',
    },
    {
        href: '/chatbot',
        label: 'Personnel Coach',
        icon: MessageSquare,
        hoverColor: 'hover:bg-pink-100 hover:text-pink-700 dark:hover:bg-pink-900/20 dark:hover:text-pink-300',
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
              className={item.hoverColor}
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
