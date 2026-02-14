/**
 * Role-Based Access Control (RBAC)
 */

export type UserRole = 'admin' | 'teacher' | 'student'

export interface Permission {
  resource: string
  action: 'create' | 'read' | 'update' | 'delete'
}

// Role permissions mapping
const rolePermissions: Record<UserRole, Permission[]> = {
  admin: [
    { resource: 'users', action: 'create' },
    { resource: 'users', action: 'read' },
    { resource: 'users', action: 'update' },
    { resource: 'users', action: 'delete' },
    { resource: 'classes', action: 'create' },
    { resource: 'classes', action: 'read' },
    { resource: 'classes', action: 'update' },
    { resource: 'classes', action: 'delete' },
    { resource: 'assessments', action: 'create' },
    { resource: 'assessments', action: 'read' },
    { resource: 'assessments', action: 'update' },
    { resource: 'assessments', action: 'delete' },
    { resource: 'analytics', action: 'read' },
    { resource: 'settings', action: 'update' },
  ],
  teacher: [
    { resource: 'classes', action: 'create' },
    { resource: 'classes', action: 'read' },
    { resource: 'classes', action: 'update' },
    { resource: 'classes', action: 'delete' },
    { resource: 'assessments', action: 'create' },
    { resource: 'assessments', action: 'read' },
    { resource: 'assessments', action: 'update' },
    { resource: 'assessments', action: 'delete' },
    { resource: 'students', action: 'create' },
    { resource: 'students', action: 'read' },
    { resource: 'students', action: 'update' },
    { resource: 'attendance', action: 'create' },
    { resource: 'attendance', action: 'read' },
    { resource: 'attendance', action: 'update' },
  ],
  student: [
    { resource: 'assessments', action: 'read' },
    { resource: 'classes', action: 'read' },
    { resource: 'submissions', action: 'create' },
    { resource: 'submissions', action: 'read' },
  ],
}

/**
 * Check if user has permission
 */
export function hasPermission(
  userRole: UserRole,
  resource: string,
  action: Permission['action']
): boolean {
  const permissions = rolePermissions[userRole] || []
  return permissions.some(
    (p) => p.resource === resource && p.action === action
  )
}

/**
 * Check if user is admin
 */
export function isAdmin(userRole: UserRole): boolean {
  return userRole === 'admin'
}

/**
 * Check if user is teacher
 */
export function isTeacher(userRole: UserRole): boolean {
  return userRole === 'teacher' || userRole === 'admin'
}

/**
 * Get all permissions for a role
 */
export function getRolePermissions(userRole: UserRole): Permission[] {
  return rolePermissions[userRole] || []
}

/**
 * Higher-order function to protect routes based on role
 */
export function requireRole(allowedRoles: UserRole[]) {
  return function (userRole: UserRole): boolean {
    return allowedRoles.includes(userRole)
  }
}

// Pre-defined role checks
export const requireAdmin = requireRole(['admin'])
export const requireTeacher = requireRole(['admin', 'teacher'])
export const requireStudent = requireRole(['admin', 'teacher', 'student'])
