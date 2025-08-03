import React from 'react';
import { Bell, Search } from 'lucide-react';
import { SidebarTrigger } from '@/components/ui/sidebar';

export function Header() {


  return (
    <div className="flex h-16 bg-background shadow-sm border-b border-border">
      <div className="flex flex-1 justify-between px-6">
        <div className="flex flex-1 items-center">
          {/* Sidebar trigger */}
          <div className="mr-3">
            <SidebarTrigger />
          </div>
          <div className="w-full max-w-lg lg:max-w-xs">
            <label htmlFor="search" className="sr-only">
              Search
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                <Search className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
              </div>
              <input
                id="search"
                name="search"
                className="block w-full rounded-md border-0 bg-muted py-2 pl-10 pr-3 text-foreground placeholder:text-muted-foreground focus:bg-background focus:ring-2 focus:ring-inset focus:ring-ring sm:text-sm"
                placeholder="Search..."
                type="search"
              />
            </div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button
            type="button"
            className="rounded-full bg-background p-1 text-muted-foreground hover:text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
          >
            <span className="sr-only">View notifications</span>
            <Bell className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}