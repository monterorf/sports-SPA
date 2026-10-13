import { Position } from './enums';

// ============================================
// PLAYER INTERFACES
// ============================================

/**
 * Representa un jugador (respuesta del API)
 * Mapea a Sports.Application.DTOs.PlayerDto (C#)
 */
export interface Player {
  /** ID único del jugador (GUID) */
  id: string;

  /** Nombre del jugador */
  firstName: string;

  /** Apellido del jugador */
  lastName: string;

  /** Nombre completo (calculado en el backend) */
  fullName: string;

  /** Fecha de nacimiento (ISO 8601) */
  dateOfBirth: string;

  /** Edad calculada (calculado en el backend) */
  age: number;

  /** Nacionalidad del jugador */
  nationality: string;

  /** Altura en centímetros */
  height: number;

  /** Peso en kilogramos */
  weight: number;

  /** Posición del jugador (viene como string desde el API) */
  position: string;

  /** Número de camiseta */
  jerseyNumber: number;

  /** URL de la foto del jugador (opcional) */
  photo?: string;

  /** Indica si el jugador está activo */
  isActive: boolean;

  /** ID del equipo al que pertenece */
  teamId: string;

  /** Nombre del equipo (opcional, populated por el backend) */
  teamName?: string;

  /** Fecha de creación del registro (ISO 8601) */
  createdAt: string;

  /** Fecha de última actualización (ISO 8601, opcional) */
  updatedAt?: string;
}

/**
 * Request para crear un nuevo jugador
 * Mapea a Sports.Application.Features.Players.Commands.CreatePlayer.CreatePlayerCommand (C#)
 */
export interface CreatePlayerRequest {
  /** Nombre del jugador (requerido) */
  firstName: string;

  /** Apellido del jugador (requerido) */
  lastName: string;

  /** Fecha de nacimiento en formato ISO 8601 (requerido) */
  dateOfBirth: string;

  /** Nacionalidad (requerido) */
  nationality: string;

  /** Altura en cm (requerido, entre 100-250) */
  height: number;

  /** Peso en kg (requerido, entre 40-150) */
  weight: number;

  /** Posición del jugador (enviar como número) */
  position: Position;

  /** Número de camiseta (requerido, entre 1-99) */
  jerseyNumber: number;

  /** ID del equipo (requerido, GUID) */
  teamId: string;

  /** URL de la foto (opcional) */
  photo?: string;
}

/**
 * ViewModel para el formulario de creación
 */
export interface PlayerFormModel {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  nationality: string;
  height: number;
  weight: number;
  position: Position;
  jerseyNumber: number;
  teamId: string;
  photo: string;
}

/**
 * Helper para crear un modelo de formulario vacío
 */
export function createEmptyPlayerForm(): PlayerFormModel {
  return {
	firstName: '',
	lastName: '',
	dateOfBirth: '',
	nationality: '',
	height: 0,
	weight: 0,
	position: Position.Forward,
	jerseyNumber: 0,
	teamId: '',
	photo: ''
  };
}

/**
 * Helper para convertir PlayerFormModel a CreatePlayerRequest
 */
export function playerFormToRequest(form: PlayerFormModel): any {
  return {
    firstName: form.firstName.trim(),
    lastName: form.lastName.trim(),
    dateOfBirth: form.dateOfBirth,
    nationality: form.nationality.trim(),
    height: Number(form.height),
    weight: Number(form.weight),
    position: Number(form.position), 
    jerseyNumber: Number(form.jerseyNumber),
    teamId: form.teamId,
    photo: form.photo?.trim() || undefined
  };
}

/**
 * Helper para calcular la edad a partir de fecha de nacimiento
 * Útil para preview en formularios
 */
export function calculateAge(dateOfBirth: string): number {
  if (!dateOfBirth) return 0;

  const today = new Date();
  const birthDate = new Date(dateOfBirth);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();

  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
	age--;
  }

  return age;
}