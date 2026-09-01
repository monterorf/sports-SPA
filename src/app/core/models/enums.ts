// ============================================
// ENUMS - Tipos deportivos, posiciones y estados
// ============================================

/**
 * Tipos de deportes disponibles en el sistema
 * Deben coincidir con Sports.Domain.Enums.SportType (C#)
 */
export enum SportType {
  Football = 1,
  Basketball = 2,
  Tennis = 3,
  Volleyball = 4,
  Baseball = 5,
  Hockey = 6,
  Rugby = 7,
  Cricket = 8,
  Golf = 9,
  Boxing = 10
}

/**
 * Posiciones de jugadores
 * Deben coincidir con Sports.Domain.Enums.Position (C#)
 */
export enum Position {
  Goalkeeper = 1,
  Defender = 2,
  Midfielder = 3,
  Forward = 4,
  Center = 5,
  Guard = 6,
  Forward_Basketball = 7,
  Pitcher = 8,
  Catcher = 9,
  Infielder = 10,
  Outfielder = 11
}

/**
 * Estados posibles de un partido
 * Deben coincidir con Sports.Domain.Enums.MatchStatus (C#)
 */
export enum MatchStatus {
  Scheduled = 1,
  InProgress = 2,
  Finished = 3,
  Postponed = 4,
  Cancelled = 5,
  Suspended = 6
}

// ============================================
// HELPERS - Conversión de enums a texto
// ============================================

/**
 * Labels legibles para SportType
 * Uso: SportTypeLabels[SportType.Football] => "Football"
 */
export const SportTypeLabels: Record<SportType, string> = {
  [SportType.Football]: 'Football',
  [SportType.Basketball]: 'Basketball',
  [SportType.Tennis]: 'Tennis',
  [SportType.Volleyball]: 'Volleyball',
  [SportType.Baseball]: 'Baseball',
  [SportType.Hockey]: 'Hockey',
  [SportType.Rugby]: 'Rugby',
  [SportType.Cricket]: 'Cricket',
  [SportType.Golf]: 'Golf',
  [SportType.Boxing]: 'Boxing'
};

/**
 * Labels legibles para Position
 */
export const PositionLabels: Record<Position, string> = {
  [Position.Goalkeeper]: 'Goalkeeper',
  [Position.Defender]: 'Defender',
  [Position.Midfielder]: 'Midfielder',
  [Position.Forward]: 'Forward',
  [Position.Center]: 'Center',
  [Position.Guard]: 'Guard',
  [Position.Forward_Basketball]: 'Forward (Basketball)',
  [Position.Pitcher]: 'Pitcher',
  [Position.Catcher]: 'Catcher',
  [Position.Infielder]: 'Infielder',
  [Position.Outfielder]: 'Outfielder'
};

/**
 * Labels legibles para MatchStatus
 */
export const MatchStatusLabels: Record<MatchStatus, string> = {
  [MatchStatus.Scheduled]: 'Scheduled',
  [MatchStatus.InProgress]: 'In Progress',
  [MatchStatus.Finished]: 'Finished',
  [MatchStatus.Postponed]: 'Postponed',
  [MatchStatus.Cancelled]: 'Cancelled',
  [MatchStatus.Suspended]: 'Suspended'
};

/**
 * Helper para obtener todos los valores de SportType como array
 * Uso en select: sportTypes.map(st => ({ id: st.value, name: st.label }))
 */
export function getSportTypeOptions() {
  return Object.entries(SportTypeLabels).map(([key, value]) => ({
	value: Number(key) as SportType,
	label: value
  }));
}

/**
 * Helper para obtener todos los valores de Position como array
 */
export function getPositionOptions() {
  return Object.entries(PositionLabels).map(([key, value]) => ({
	value: Number(key) as Position,
	label: value
  }));
}

/**
 * Helper para obtener el label de un SportType específico
 * @param sportType - Valor numérico del enum SportType
 * @returns Label del deporte o 'Unknown'
 */
export function getSportTypeLabel(sportType: number): string {
  return SportTypeLabels[sportType as SportType] || 'Unknown';
}

/**
 * Helper para obtener el label de una Position específica
 * @param position - Valor numérico del enum Position
 * @returns Label de la posición o 'Unknown'
 */
export function getPositionLabel(position: number): string {
  return PositionLabels[position as Position] || 'Unknown';
}

/**
 * Helper para obtener el label de un MatchStatus específico
 * @param status - Valor numérico del enum MatchStatus
 * @returns Label del estado o 'Unknown'
 */
export function getMatchStatusLabel(status: number): string {
  return MatchStatusLabels[status as MatchStatus] || 'Unknown';
}