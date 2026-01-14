'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { 
  LayoutDashboard, 
  Package, 
  Receipt, 
  Calculator,
  Warehouse 
} from 'lucide-react'

const links = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Warehouse', href: '/warehouse', icon: Warehouse },
  { name: 'Shop Inventory', href: '/shop-inventory', icon: Package },
  { name: 'POS Terminal', href: '/pos', icon: Receipt },
  { name: 'Accounting', href: '/accounting', icon: Calculator },
]

export function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="pb-12 w-64 border-r h-screen sticky top-0">
      <div className="space-y-4 py-4">
        <div className="px-3 py-2">
          <h2 className="mb-2 px-4 text-lg font-semibold tracking-tight">
            Yames POS App
          </h2>
        </div>
        <div className="space-y-1">
          {links.map((link) => (
            <Button
              key={link.href}
              variant={pathname === link.href ? "secondary" : "ghost"}
              className="w-full justify-start"
              asChild
            >
              <Link href={link.href}>
                <link.icon className="mr-2 h-4 w-4" />
                {link.name}
              </Link>
            </Button>
          ))}
        </div>
      </div>
    </div>
  )
}
