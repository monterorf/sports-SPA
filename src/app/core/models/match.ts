// ============================================
// MATCH INTERFACES
// ============================================

/**
 * Representa un partido (respuesta del API)
 * Mapea a Sports.Application.DTOs.MatchDto (C#)
 */
export interface Match {
  /** ID único del partido (GUID) */
  id: string;

  /** ID del equipo local */
  homeTeamId: string;

  /** Nombre del equipo local */
  homeTeamName: string;

  /** ID del equipo visitante */
  awayTeamId: string;

  /** Nombre del equipo visitante */
  awayTeamName: string;

  /** Fecha programada del partido (ISO 8601) */
  scheduledDate: string;

  /** Fecha de inicio real del partido (ISO 8601, opcional) */
  startDate?: string;

  /** Fecha de finalización del partido (ISO 8601, opcional) */
  endDate?: string;

  /** Lugar/estadio donde se juega */
  venue: string;

  /** Nombre de la competición (opcional) */
  competition?: string;

  /** Temporada del partido (opcional, ej: "2023/2024") */
  season?: string;

  /** Marcador del equipo local */
  homeTeamScore: number;

  /** Marcador del equipo visitante */
  awayTeamScore: number;

  /** Estado del partido (viene como string desde el API) */
  status: string;

  /** Tipo de deporte (viene como string desde el API) */
  sportType: string;

  /** Resultado del partido (calculado en el backend) */
  winner: string;

  /** Fecha de creación del registro (ISO 8601) */
  createdAt: string;

  /** Fecha de última actualización (ISO 8601, opcional) */
  updatedAt?: string;
}

/**
 * Helper para obtener clase CSS según el estado del partido
 */
export function getMatchStatusClass(status: string): string {
  const statusLower = status.toLowerCase().replace(/\s/g, '');

  const classMap: Record<string, string> = {
	'scheduled': 'status-scheduled',
	'inprogress': 'status-inprogress',
	'finished': 'status-finished',
	'postponed': 'status-postponed',
	'cancelled': 'status-cancelled',
	'suspended': 'status-suspended'
  };

  return classMap[statusLower] || 'status-unknown';
}

/**
 * Helper para obtener icono según el estado del partido
 */
export function getMatchStatusIcon(status: string): string {
  const statusLower = status.toLowerCase().replace(/\s/g, '');

  const iconMap: Record<string, string> = {
	'scheduled': '📅',
	'inprogress': '▶️',
	'finished': '✅',
	'postponed': '⏸️',
	'cancelled': '❌',
	'suspended': '⏹️'
  };

  return iconMap[statusLower] || '❓';
}

/**
 * Helper para formatear el resultado del partido
 */
export function formatMatchResult(match: Match): string {
  if (match.status.toLowerCase() !== 'finished') {
	return 'TBD';
  }

  return `${match.homeTeamScore} - ${match.awayTeamScore}`;
}

/**
 * Helper para determinar si un equipo ganó
 */
export function isWinner(match: Match, isHomeTeam: boolean): boolean {
  if (match.status.toLowerCase() !== 'finished') {
	return false;
  }

  if (isHomeTeam) {
	return match.homeTeamScore > match.awayTeamScore;
  } else {
	return match.awayTeamScore > match.homeTeamScore;
  }
}