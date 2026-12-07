
/**
 * =====================================================
 * GARIS - ACCESS CONTROL CONFIGURATION
 * =====================================================
 **/

// =====================================================
// ROLE CONSTANTS
// =====================================================

export const USER_ROLES = Object.freeze({
  ADMIN: "ADMIN",
  PIC: "PIC",
});

// =====================================================
// ROUTE ACCESS
// =====================================================


export const ROUTE_ACCESS = Object.freeze({
  dashboard: [USER_ROLES.ADMIN, USER_ROLES.PIC],
  projects: [USER_ROLES.ADMIN, USER_ROLES.PIC],
  visualization: [USER_ROLES.ADMIN, USER_ROLES.PIC],
  budget: [USER_ROLES.ADMIN, USER_ROLES.PIC],

  perizinan: [USER_ROLES.ADMIN, USER_ROLES.PIC],
  pengadaan: [USER_ROLES.ADMIN, USER_ROLES.PIC],
  row: [USER_ROLES.ADMIN, USER_ROLES.PIC],
  sertifikasi: [USER_ROLES.ADMIN, USER_ROLES.PIC],

  archive: [USER_ROLES.ADMIN, USER_ROLES.PIC],
});

// =====================================================
// ROLE PERMISSIONS
// =====================================================

export const ROLE_PERMISSIONS = Object.freeze({
  [USER_ROLES.ADMIN]: Object.freeze({
    // Pengelolaan proyek
    viewAllProjects: true,
    manageProjects: true,
    editProjectData: true,
    deleteProjects: true,

    // Pengelolaan bidang pekerjaan
    viewAllFields: true,
    updateAllFields: true,
    manageEvidence: true,
    manageTimeline: true,

    // Tahapan pekerjaan
    advanceStages: true,
    reopenCompletedStages: true,

    // Arsip
    viewArchive: true,
    archiveProjects: true,
    reopenArchivedProjects: true,

    // Pengelolaan aplikasi
    manageUsers: true,
    manageAccess: true,
  }),

  [USER_ROLES.PIC]: Object.freeze({
    // Pengelolaan proyek
    viewAllProjects: false,
    viewAssignedProjects: true,
    manageProjects: false,
    editProjectData: false,
    deleteProjects: false,

    // Pengelolaan bidang pekerjaan
    viewAllFields: false,
    updateAssignedFields: true,
    manageEvidence: true,
    manageTimeline: true,

    // Tahapan pekerjaan
    advanceStages: true,
    reopenCompletedStages: false,

    // Arsip
    viewArchive: true,
    archiveProjects: false,
    reopenArchivedProjects: false,

    // Pengelolaan aplikasi
    manageUsers: false,
    manageAccess: false,
  }),
});

// =====================================================
// ROLE HELPERS
// =====================================================

/**
 * Mengambil role dari objek user.
 * Mendukung format user.role maupun user.roles.
 */
export const getUserRole = (user) => {
  if (!user || typeof user !== "object") {
    return null;
  }

  const rawRole = user.role ?? user.roles;

  const role = Array.isArray(rawRole)
    ? rawRole[0]
    : rawRole;

  if (typeof role !== "string") {
    return null;
  }

  return role.trim().toUpperCase() || null;
};

/**
 * Memeriksa apakah role termasuk role yang dikenal.
 */
export const isValidRole = (role) => {
  if (typeof role !== "string") {
    return false;
  }

  return Object.values(USER_ROLES).includes(
    role.trim().toUpperCase(),
  );
};

/**
 * Memeriksa apakah pengguna memiliki salah satu
 * dari role yang diizinkan.
 */
export const hasAnyRole = (user, allowedRoles = []) => {
  const userRole = getUserRole(user);

  if (!userRole || !Array.isArray(allowedRoles)) {
    return false;
  }

  const normalizedRoles = allowedRoles.map((role) =>
    String(role).trim().toUpperCase(),
  );

  return normalizedRoles.includes(userRole);
};

/**
 * Mengambil daftar role yang diizinkan untuk route.
 */
export const getAllowedRolesForRoute = (routeKey) => {
  return ROUTE_ACCESS[routeKey] || [];
};

/**
 * Memeriksa akses role terhadap route.
 */
export const canAccessRoute = (user, routeKey) => {
  const allowedRoles = getAllowedRolesForRoute(routeKey);

  return hasAnyRole(user, allowedRoles);
};

/**
 * Memeriksa permission tertentu berdasarkan role.
 *
 * Contoh:
 * hasPermission(user, "reopenCompletedStages")
 */
export const hasPermission = (user, permission) => {
  const role = getUserRole(user);

  if (!role || !permission) {
    return false;
  }

  const permissions = ROLE_PERMISSIONS[role];

  if (!permissions) {
    return false;
  }

  return permissions[permission] === true;
};
