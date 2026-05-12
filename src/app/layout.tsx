'use client';

import { usePathname } from 'next/navigation';
import './globals.css';
import { SidebarProvider, Sidebar, SidebarInset } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/app-sidebar';
import { Toaster } from "@/components/ui/toaster";
import { TaskProvider } from '@/context/TaskContext';
import { ProjectProvider } from '@/context/ProjectContext';
import { SubProjectProvider } from '@/context/SubProjectContext';
import { AuthProvider } from '@/context/AuthContext';
import { ThemeProvider } from 'next-themes';
import { Inter } from 'next/font/google';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
});


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = usePathname();
  const showSidebar = !['/', '/login', '/signup', '/forgot-password', '/verify-email'].includes(pathname);

  return (
    <html lang="en" className={`${inter.variable} h-full`} suppressHydrationWarning>
      <head>
        <title>LesterTask</title>
        <meta name="description" content="A modern task management application." />
      </head>
      <body className="font-body antialiased h-full">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <AuthProvider>
              <ProjectProvider>
              <SubProjectProvider>
                  <TaskProvider>
                  {showSidebar ? (
                      <SidebarProvider>
                      <Sidebar>
                          <AppSidebar />
                      </Sidebar>
                      <SidebarInset>
                          {children}
                      </SidebarInset>
                      </SidebarProvider>
                  ) : (
                      children
                  )}
                  </TaskProvider>
              </SubProjectProvider>
              </ProjectProvider>
          </AuthProvider>
        </ThemeProvider>
        <Toaster />
      </body>
    </html>
  );
}