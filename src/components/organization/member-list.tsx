"use client"

import { memo } from "react"
import { Users } from "lucide-react"
import { MemberItem } from "./member-item"

interface Member {
  id: string
  userId: string
  role: string
  joinedAt: string
  user: {
    id: string
    email: string
    firstName?: string
    lastName?: string
    avatarUrl?: string
  }
}

interface MemberListProps {
  members: Member[]
  organizationId: string
  onRoleChange: (memberId: string, newRole: string) => void
  onRemove: (memberId: string, memberName: string) => void
}

/**
 * Composant pour afficher la liste des membres d'une organisation
 */
export const MemberList = memo(function MemberList({
  members,
  organizationId,
  onRoleChange,
  onRemove,
}: MemberListProps) {
  if (members.length === 0) {
    return (
      <div className="text-center py-8">
        <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <p className="text-muted-foreground">Aucun membre</p>
        <p className="text-sm text-muted-foreground mt-2">
          Invitez des utilisateurs à rejoindre votre organisation
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {members.map((member) => (
        <MemberItem
          key={member.id}
          member={member}
          organizationId={organizationId}
          onRoleChange={onRoleChange}
          onRemove={onRemove}
        />
      ))}
    </div>
  )
})

