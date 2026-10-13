import { Routes } from '@angular/router';
import { TeamListComponent } from './features/teams/team-list/team-list';
import { TeamDetailComponent } from './features/teams/team-detail/team-detail';
import { TeamFormComponent } from './features/teams/team-form/team-form';
import { PlayerListComponent } from './features/players/player-list/player-list';
import { PlayerFormComponent } from './features/players/player-form/player-form';
import { MatchListComponent } from './features/matches/match-list/match-list';

export const routes: Routes = [
  { path: '', redirectTo: '/teams', pathMatch: 'full' },

  // Teams routes
  { path: 'teams', component: TeamListComponent },
  { path: 'teams/new', component: TeamFormComponent },
  { path: 'teams/:id', component: TeamDetailComponent },
  { path: 'teams/edit/:id', component: TeamFormComponent },

  // Players routes
  { path: 'players', component: PlayerListComponent },
  { path: 'players/new', component: PlayerFormComponent },
  { path: 'players/:id', component: PlayerFormComponent },  // ← Agregar aquí

  // Matches routes
  { path: 'matches', component: MatchListComponent },

  // Wildcard route
  { path: '**', redirectTo: '/teams' }
];