import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Metin2 Patcher - Admin",
  description: "Painel administrativo do Metin2 Patcher",
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <>{children}</>
}
