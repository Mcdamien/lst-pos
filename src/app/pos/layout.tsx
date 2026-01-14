import { Sidebar } from "@/components/layout/sidebar"

export default function POSLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <main className="flex-1 h-screen overflow-hidden">
        {children}
      </main>
    </div>
  )
}
