import {
  IconLayoutDashboard,
  IconUser,
  IconSettings,
  IconReportAnalytics,
  IconShield,
} from '@tabler/icons-react'
import { Command } from 'lucide-react'
import { type SidebarData } from '../types'
import { getUserInfo } from '@/lib/auth'

// Get user info from token for dynamic user data
const userInfo = getUserInfo()

export const sidebarData: SidebarData = {
  user: {
    name: userInfo?.email?.split('@')[0] || 'User',
    email: userInfo?.email || 'user@example.com',
    avatar: '/avatars/default.jpg',
  },
  teams: [
    {
      name: 'Panda App',
      logo: Command,
      plan: 'React + Vite',
    },
  ],
  navGroups: [
    {
      title: 'Main',
      items: [
        {
          title: 'Dashboard',
          url: '/dashboard',
          icon: IconLayoutDashboard,
        },
        {
          title: 'Profile',
          url: '/profile',
          icon: IconUser,
        },
        {
          title: 'Admin',
          url: '/admin',
          icon: IconShield,
        },
        {
          title: 'Reports',
          url: '/reports',
          icon: IconReportAnalytics,
        },
      ],
    },
    {
      title: 'Settings',
      items: [
        {
          title: 'Settings',
          url: '/settings',
          icon: IconSettings,
        },
      ],
    },
  ],
}
