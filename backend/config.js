export const PORT = process.env.PORT || 5000;
export const JWT_SECRET = process.env.JWT_SECRET || 'rbacasupersecretkey12345';

// Role definitions
export const ROLES = {
  ADMIN: 'Admin',
  EDITOR: 'Editor',
  VIEWER: 'Viewer'
};

// Permission matrix
export const PERMISSIONS = {
  // User Management
  MANAGE_USERS: 'manage_users', // Create/Edit/Delete users

  // Resource Management
  CREATE_RESOURCE: 'create_resource',
  READ_RESOURCE: 'read_resource',
  UPDATE_RESOURCE: 'update_resource',
  DELETE_RESOURCE: 'delete_resource'
};

// Map roles to permissions
export const ROLE_PERMISSIONS = {
  [ROLES.ADMIN]: [
    PERMISSIONS.MANAGE_USERS,
    PERMISSIONS.CREATE_RESOURCE,
    PERMISSIONS.READ_RESOURCE,
    PERMISSIONS.UPDATE_RESOURCE,
    PERMISSIONS.DELETE_RESOURCE
  ],
  [ROLES.EDITOR]: [
    PERMISSIONS.CREATE_RESOURCE,
    PERMISSIONS.READ_RESOURCE,
    PERMISSIONS.UPDATE_RESOURCE
  ],
  [ROLES.VIEWER]: [
    PERMISSIONS.READ_RESOURCE
  ]
};
