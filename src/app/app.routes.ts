import { Routes } from '@angular/router';
import { Agendar } from './pages/agendar/agendar';
import { MeusHorarios } from './pages/meus-horarios/meus-horarios';
import { Painel } from './pages/painel/painel';

export const routes: Routes = [
  { path: '', component: Agendar, title: 'Agendar horário | Navalha Barbearia' },
  { path: 'meus-horarios', component: MeusHorarios, title: 'Meus horários | Navalha Barbearia' },
  { path: 'painel', component: Painel, title: 'Painel do barbeiro | Navalha Barbearia' },
  { path: '**', redirectTo: '' },
];
