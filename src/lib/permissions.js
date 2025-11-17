import { prisma } from './prisma';

/**
 * Verifica si un usuario tiene un rol específico
 * @param {Object} user - Objeto usuario con roleId o role incluido
 * @param {string} roleName - Nombre del rol a verificar
 * @returns {Promise<boolean>}
 */
export async function hasRole(user, roleName) {
  if (!user || !roleName) return false;

  // Si el usuario ya tiene el rol cargado
  if (user.role && user.role.name === roleName) {
    return true;
  }

  // Si solo tenemos roleId, hacer query
  if (user.roleId) {
    const role = await prisma.role.findUnique({
      where: { id: user.roleId },
    });
    return role?.name === roleName;
  }

  return false;
}

/**
 * Verifica si un usuario tiene un permiso específico
 * @param {Object} user - Objeto usuario con roleId o role incluido
 * @param {string} permissionName - Nombre del permiso a verificar
 * @returns {Promise<boolean>}
 */
export async function hasPermission(user, permissionName) {
  if (!user || !permissionName) return false;

  let roleId = user.roleId;

  // Si tenemos el rol cargado pero no el roleId
  if (user.role && !roleId) {
    roleId = user.role.id;
  }

  if (!roleId) return false;

  // Verificar si el rol tiene el permiso
  const rolePermission = await prisma.rolePermission.findFirst({
    where: {
      roleId,
      permission: {
        name: permissionName,
      },
    },
    include: {
      permission: true,
    },
  });

  return !!rolePermission;
}

/**
 * Obtiene todos los permisos de un usuario
 * @param {Object} user - Objeto usuario con roleId
 * @returns {Promise<Array>}
 */
export async function getUserPermissions(user) {
  if (!user || !user.roleId) return [];

  const rolePermissions = await prisma.rolePermission.findMany({
    where: {
      roleId: user.roleId,
    },
    include: {
      permission: true,
    },
  });

  return rolePermissions.map((rp) => rp.permission.name);
}

/**
 * Helper para usar en middleware - requiere un rol específico
 * @param {string} roleName - Nombre del rol requerido
 * @returns {Function}
 */
export function requireRole(roleName) {
  return async (user) => {
    const hasRequiredRole = await hasRole(user, roleName);
    if (!hasRequiredRole) {
      throw new Error(`Se requiere el rol: ${roleName}`);
    }
    return true;
  };
}

/**
 * Helper para usar en middleware - requiere un permiso específico
 * @param {string} permissionName - Nombre del permiso requerido
 * @returns {Function}
 */
export function requirePermission(permissionName) {
  return async (user) => {
    const hasRequiredPermission = await hasPermission(user, permissionName);
    if (!hasRequiredPermission) {
      throw new Error(`Se requiere el permiso: ${permissionName}`);
    }
    return true;
  };
}

/**
 * Verifica si un usuario es administrador
 * @param {Object} user - Objeto usuario
 * @returns {Promise<boolean>}
 */
export async function isAdmin(user) {
  return hasRole(user, 'admin');
}

/**
 * Verifica si un usuario es cliente
 * @param {Object} user - Objeto usuario
 * @returns {Promise<boolean>}
 */
export async function isClient(user) {
  return hasRole(user, 'client');
}



