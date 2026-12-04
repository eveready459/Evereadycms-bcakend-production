import type { Access } from 'payload'

type PermissionMap = {
  [collection: string]: {
    read?: boolean
    create?: boolean
    update?: boolean
    delete?: boolean
  }
}

export const Deletepermission =
  ({ collection }: { collection: string }): Access =>
  async ({ req }) => {
    const user = req.user

    // ❌ Not logged in
    if (!user) return false

    let role = user.role

    try {
      // 🔥 If role is just an ID → fetch full role
      if (!role || typeof role === 'string' || !role.permissions) {
        const roleId = typeof role === 'string' ? role : typeof role === 'object' ? role?.id : null

        if (!roleId) return false

        role = await req.payload.findByID({
          collection: 'role',
          id: roleId,
        })
      }

       if (role?.value === 'ADMIN') {
        return true
      }

      const permissions = role?.permissions as PermissionMap
      const allowed = permissions?.[collection]?.delete

      return !!allowed
    } catch (error) {
      console.error('Permission error:', error)
      return false
    }
  }
