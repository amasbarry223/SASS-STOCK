"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  LayoutDashboard,
  Package,
  ArrowRightLeft,
  Warehouse,
  Users,
  FileText,
  Settings,
  Bell,
  LogOut,
  Menu,
  X,
  Store,
  Truck,
  ClipboardList,
  ShoppingCart,
  ShoppingBag
} from "lucide-react"
import { useState } from "react"

const navigation = [
  { name: "Tableau de bord", href: "/dashboard", icon: LayoutDashboard },
  { name: "Produits", href: "/dashboard/products", icon: Package },
  { name: "Clients", href: "/dashboard/customers", icon: Users },
  { name: "Ventes", href: "/dashboard/sales", icon: ShoppingCart },
  { name: "Achats", href: "/dashboard/purchases/orders", icon: ShoppingBag },
  { name: "Inventaires", href: "/dashboard/inventories", icon: ClipboardList },
  { name: "Transferts", href: "/dashboard/transfers", icon: ArrowRightLeft },
  { name: "Mouvements", href: "/dashboard/movements", icon: ArrowRightLeft },
  { name: "Emplacements", href: "/dashboard/locations", icon: Warehouse },
  { name: "Fournisseurs", href: "/dashboard/suppliers", icon: Truck },
  { name: "Organisation", href: "/dashboard/organization", icon: Store },
  { name: "Rapports", href: "/dashboard/reports", icon: FileText },
  { name: "Notifications", href: "/dashboard/notifications", icon: Bell },
  { name: "Paramètres", href: "/dashboard/settings", icon: Settings },
]

export function Sidebar() {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      {/* Mobile menu button */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-background border-b px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsOpen(true)}
            aria-label="Ouvrir le menu"
            aria-expanded={isOpen}
            aria-controls="sidebar-navigation"
          >
            <Menu className="h-6 w-6" aria-hidden="true" />
          </Button>
          <span className="font-bold text-lg">StockPro</span>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => {}}
          aria-label="Déconnexion"
        >
          <LogOut className="h-5 w-5" aria-hidden="true" />
        </Button>
      </div>

      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed top-0 left-0 z-50 h-full w-64 bg-background border-r transition-transform duration-200 ease-in-out",
          "lg:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-full flex-col">
          {/* Logo and close button */}
          <div className="flex items-center justify-between border-b p-4 lg:p-6">
            <div className="flex items-center gap-2">
              <Package className="h-8 w-8 text-primary" />
              <span className="text-xl font-bold">StockPro</span>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setIsOpen(false)}
              aria-label="Fermer le menu"
            >
              <X className="h-6 w-6" aria-hidden="true" />
            </Button>
          </div>

          {/* Navigation */}
          <nav id="sidebar-navigation" className="flex-1 overflow-y-auto py-4" aria-label="Navigation principale">
            <ul className="space-y-1 px-3">
              {navigation.map((item) => {
                const isActive = pathname === item.href || pathname?.startsWith(`${item.href}/`)
                return (
                  <li key={item.name}>
                    <Link
                      href={item.href}
                      onClick={() => setIsOpen(false)}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                        isActive
                          ? "bg-primary text-primary-foreground"
                          : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                      )}
                    >
                      <item.icon className="h-5 w-5" />
                      {item.name}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>

          {/* User info and logout */}
          <div className="border-t p-4 lg:p-6">
            <Button
              variant="ghost"
              className="w-full justify-start gap-3 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
              onClick={() => {}}
              aria-label="Déconnexion"
            >
              <LogOut className="h-5 w-5" aria-hidden="true" />
              Déconnexion
            </Button>
          </div>
        </div>
      </aside>

      {/* Spacer for mobile */}
      <div className="lg:hidden h-16" />
    </>
  )
}
