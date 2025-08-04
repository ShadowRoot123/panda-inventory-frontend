import {
  IconLayoutDashboard,
  IconPackage,
  IconPackages,
  IconAdjustments,
  IconSettings,
  IconMapPin,
  IconReceipt,
} from '@tabler/icons-react'
import { Command } from 'lucide-react'
import { type SidebarData } from '../types'
import { getUserInfo } from '@/lib/auth'
import { getTranslation, type Language } from '@/lib/translations'

// Get user info from token for dynamic user data
const userInfo = getUserInfo()

export const getSidebarData = (language: Language): SidebarData => ({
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
          title: getTranslation(language, 'dashboard'),
          url: '/dashboard',
          icon: IconLayoutDashboard,
        },
        {
          title: getTranslation(language, 'products'),
          icon: IconPackages,
          items: [
            {
              title: 'Product',
              url: '/products',
            },
            {
              title: 'Product Groups',
              url: '/product-groups',
            },
          ],
        },
        {
          title: getTranslation(language, 'inventory'),
          icon: IconAdjustments,
          items: [
            {
              title: getTranslation(language, 'inventory'),
              url: '/inventory',
            },
            {
              title: 'Adjustments',
              url: '/inventory/adjustments',
            },
            {
              title: 'Locations',
              url: '/inventory/locations',
            },
          ],
        },
        {
          title: 'Point of Sale',
          icon: IconReceipt,
          items: [
            {
              title: 'POS Terminal',
              url: '/pos',
            },
            {
              title: 'Orders',
              url: '/pos/orders',
            },
          ],
        },
        {
          title: getTranslation(language, 'settings'),
          url: '/settings',
          icon: IconSettings,
        },
      ],
    },
  ],
})

// For backward compatibility, export a default English version
export const sidebarData: SidebarData = getSidebarData('en')
