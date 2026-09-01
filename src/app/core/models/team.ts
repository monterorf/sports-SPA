
import { SportType } from './enums';
// ============================================
// TEAM INTERFACES
// ============================================

/**
 * Representa un equipo deportivo (respuesta del API)
 * Mapea a Sports.Application.DTOs.TeamDto (C#)
 */
export interface Team {
  /** ID único del equipo (GUID) */
  id: string;

  /** Nombre completo del equipo */
  name: string;

  /** Nombre corto/abreviatura (ej: "RMA" para Real Madrid) */
  shortName: string;

  /** URL del logo del equipo (opcional) */
  logo?: string;

  /** Fecha de fundación del equipo (ISO 8601) */
  foundedDate: string;

  /** Ciudad donde se ubica el equipo */
  city: string;

  /** País del equipo */
  country: string;

  /** Nombre del estadio del equipo (opcional) */
  stadium?: string;

  /** Tipo de deporte (viene como string desde el API) */
  sportType: string;

  /** Indica si el equipo está activo */
  isActive: boolean;

  /** Fecha de creación del registro (ISO 8601) */
  createdAt: string;

  /** Fecha de última actualización (ISO 8601, opcional) */
  updatedAt?: string;
}

/**
 * Request para crear un nuevo equipo
 * Mapea a Sports.Application.Features.Teams.Commands.CreateTeam.CreateTeamCommand (C#)
 */
export interface CreateTeamRequest {
  /** Nombre completo del equipo (requerido) */
  name: string;

  /** Nombre corto/abreviatura (requerido, máx 10 caracteres) */
  shortName: string;

  /** Fecha de fundación en formato ISO 8601 (requerido) */
  foundedDate: string;

  /** Ciudad del equipo (requerido) */
  city: string;

  /** País del equipo (requerido) */
  country: string;

  /** Tipo de deporte (enviar como número) */
  sportType: SportType;

  /** URL del logo (opcional) */
  logo?: string;

  /** Nombre del estadio (opcional) */
  stadium?: string;
}

/**
 * ViewModel para el formulario de creación
 * Incluye validaciones adicionales del lado del cliente
 */
export interface TeamFormModel {
  name: string;
  shortName: string;
  foundedDate: string;
  city: string;
  country: string;
  sportType: SportType;
  logo: string;
  stadium: string;
}

/**
 * Helper para crear un modelo de formulario vacío
 */
export function createEmptyTeamForm(): TeamFormModel {
  return {
	name: '',
	shortName: '',
	foundedDate: '',
	city: '',
	country: '',
	sportType: SportType.Football,
	logo: '',
	stadium: ''
  };
}

/**
 * Helper para convertir TeamFormModel a CreateTeamRequest
 */
export function teamFormToRequest(form: TeamFormModel): CreateTeamRequest {
  return {
	name: form.name.trim(),
	shortName: form.shortName.trim().toUpperCase(),
	foundedDate: form.foundedDate,
	city: form.city.trim(),
	country: form.country.trim(),
	sportType: form.sportType,
	logo: form.logo.trim() || undefined,
	stadium: form.stadium.trim() || undefined
  };
}
