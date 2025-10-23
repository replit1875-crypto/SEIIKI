'use client';

import { AdminSidebar } from '@/components/layout/admin-sidebar';
import { Button } from '@/components/ui/button';
import { LogOut, Menu } from 'lucide-react';
import Link from 'next/link';
import { AdminAuthGuard } from '@/components/auth/admin-auth-guard';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { useState } from 'react';
import { Logo } from '@/components/icons';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      window.location.href = '/login';
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  return (
    <AdminAuthGuard>
      <div className="flex h-screen bg-background">
        {/* Desktop Sidebar */}
        <div className="hidden lg:flex lg:flex-shrink-0">
          <div className="flex flex-col w-64">
            <div className="flex flex-col h-0 flex-1 border-r bg-card">
              <div className="flex-1 flex flex-col pt-5 pb-4 overflow-y-auto">
                <div className="flex items-center flex-shrink-0 px-4">
                  <Link href="/" className="flex items-center space-x-2">
                    <Logo className="h-8 w-auto" />
                    <span className="font-bold text-lg">Admin</span>
                  </Link>
                </div>
                <nav className="mt-5 flex-1">
                  <AdminSidebar />
                </nav>
              </div>
              <div className="flex-shrink-0 flex border-t border-border p-4">
                <Button 
                  variant="outline" 
                  onClick={handleLogout}
                  className="w-full justify-start"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Header */}
        <div className="lg:hidden">
          <div className="flex items-center justify-between px-4 py-2 bg-card border-b">
            <div className="flex items-center space-x-2">
              <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <Menu className="h-6 w-6" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="p-0 w-64">
                  <div className="flex flex-col h-full">
                    <div className="flex items-center flex-shrink-0 px-4 py-4 border-b">
                      <Link href="/" className="flex items-center space-x-2">
                        <Logo className="h-8 w-auto" />
                        <span className="font-bold text-lg">Admin</span>
                      </Link>
                    </div>
                    <nav className="flex-1 overflow-y-auto">
                      <AdminSidebar />
                    </nav>
                    <div className="border-t p-4">
                      <Button 
                        variant="outline" 
                        onClick={handleLogout}
                        className="w-full justify-start"
                      >
                        <LogOut className="mr-2 h-4 w-4" />
                        Logout
                      </Button>
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
              <Link href="/" className="flex items-center space-x-2">
                <Logo className="h-6 w-auto" />
                <span className="font-semibold">Admin</span>
              </Link>
            </div>
            <Button 
              variant="outline" 
              size="sm"
              onClick={handleLogout}
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Main content */}
        <div className="flex flex-col w-0 flex-1 overflow-hidden">
          <main className="flex-1 relative overflow-y-auto focus:outline-none">
            <div className="py-6">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
                {children}
              </div>
            </div>
          </main>
        </div>
      </div>
    </AdminAuthGuard>
  );
}