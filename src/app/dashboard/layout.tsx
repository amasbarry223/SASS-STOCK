import { Sidebar } from "@/components/layout/sidebar"
import { Header } from "@/components/layout/header"
import { SkipLink } from "@/components/ui/skip-link"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-background">
      <SkipLink href="#main-content" />
      <Sidebar />
      <div className="lg:pl-64">
        <Header />
        <main id="main-content" className="p-4 lg:p-6" role="main" tabIndex={-1}>
          {children}
        </main>
      </div>
    </div>
  )
}
