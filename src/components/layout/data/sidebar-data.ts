import {
  IconLayoutDashboard,
  IconPackage,
  IconPackages,
  IconAdjustments,
  IconSettings,
} from '@tabler/icons-react'
import { Command } from 'lucide-react'
import { type SidebarData } from '../types'
import { getUserInfo } from '@/lib/auth'

// Get user info from token for dynamic user data
const userInfo = getUserInfo()

export const sidebarData: SidebarData = {
  user: {
    name: userInfo?.name || userInfo?.email?.split('@')[0] || 'User',
    email: userInfo?.email || 'user@example.com',
    avatar: '/avatars/default.jpg',
  },
  teams: [
    {
      name: 'Panda Inventory',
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
          title: 'Products',
          icon: IconPackages,
          items: [
            {
              title: 'Product',
              url: '/products',
            },
            {
              title: 'Product Groups',
              url: '/products/groups',
            },
            {
              title: 'Inventory Adjustment',
              url: '/products/inventory-adjustment',
            },
          ],
        },
        {
          title: 'Settings',
          url: '/settings',
          icon: IconSettings,
        },
      ],
    },
  ],
}
