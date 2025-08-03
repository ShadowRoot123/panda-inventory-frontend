import React from 'react';
import { Palette } from 'lucide-react';
import { useTheme } from '@/contexts/theme-context';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';

const themes = [
  { value: 'light', label: 'Light', color: 'bg-white border-gray-200' },
  { value: 'dark', label: 'Dark', color: 'bg-gray-900 border-gray-700' },
  { value: 'blue', label: 'Blue', color: 'bg-blue-600 border-blue-500' },
  { value: 'green', label: 'Green', color: 'bg-green-600 border-green-500' },
] as const;

export function ThemeSwitcher() {
  const { theme, setTheme } = useTheme();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="h-8 w-8">
          <Palette className="h-4 w-4" />
          <span className="sr-only">Toggle theme</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {themes.map((themeOption) => (
          <DropdownMenuItem
            key={themeOption.value}
            onClick={() => setTheme(themeOption.value as any)}
            className="flex items-center gap-2"
          >
            <div className={`w-4 h-4 rounded-full border-2 ${themeOption.color}`} />
            <span>{themeOption.label}</span>
            {theme === themeOption.value && (
              <span className="ml-auto text-xs">✓</span>
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}