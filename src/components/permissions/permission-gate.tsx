"use client"

// PermissionGate component - Frontend only version
// Always renders children since there's no backend permission system
export function PermissionGate({
  children,
  permission,
  organizationId,
}: {
  children: React.ReactNode
  permission?: string
  organizationId?: string | null
}) {
  // In frontend-only mode, always render children
  return <>{children}</>
}

