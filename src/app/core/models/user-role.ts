/**
 * Roles de usuario en el sistema
 * Deben coincidir con los roles del backend
 */
export enum UserRole {
  Admin = 'Admin',
  LeagueManager = 'LeagueManager',
  TeamManager = 'TeamManager',
  Player = 'Player',
  Spectator = 'Spectator'
}

/**
 * Mapeo de roles a etiquetas legibles
 */
export const USER_ROLE_LABELS: Record<UserRole, string> = {
  [UserRole.Admin]: 'Administrador',
  [UserRole.LeagueManager]: 'Gestor de Liga',
  [UserRole.TeamManager]: 'Gestor de Equipo',
  [UserRole.Player]: 'Jugador',
  [UserRole.Spectator]: 'Espectador'
};

/**
 * Obtiene la etiqueta legible de un rol
 */
export function getRoleLabel(role: UserRole | string): string {
  return USER_ROLE_LABELS[role as UserRole] || role;
}
