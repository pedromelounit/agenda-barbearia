import { Barbeiro, Servico } from '../models/tipos';

export const SERVICOS: Servico[] = [
  { id: 1, nome: 'Corte', duracao: 30, preco: 35 },
  { id: 2, nome: 'Barba', duracao: 30, preco: 25 },
  { id: 3, nome: 'Degradê na navalha', duracao: 45, preco: 45 },
  { id: 4, nome: 'Sobrancelha', duracao: 15, preco: 10 },
  { id: 5, nome: 'Pigmentação', duracao: 30, preco: 30 },
  { id: 6, nome: 'Hidratação', duracao: 30, preco: 25 },
];

export const BARBEIROS: Barbeiro[] = [
  { id: 1, nome: 'Rafael', especialidade: 'Degradê e desenhos', foto: 'RF', folga: 1 },
  { id: 2, nome: 'Jonas', especialidade: 'Barba e navalha', foto: 'JN', folga: 2 },
  { id: 3, nome: 'Caio', especialidade: 'Cortes clássicos', foto: 'CA', folga: 3 },
];

// horários em minutos. domingo fechado
export const FUNCIONAMENTO: Record<number, { abre: number; fecha: number; almoco?: [number, number] } | null> = {
  0: null,
  1: { abre: 9 * 60, fecha: 19 * 60, almoco: [12 * 60, 13 * 60] },
  2: { abre: 9 * 60, fecha: 19 * 60, almoco: [12 * 60, 13 * 60] },
  3: { abre: 9 * 60, fecha: 19 * 60, almoco: [12 * 60, 13 * 60] },
  4: { abre: 9 * 60, fecha: 19 * 60, almoco: [12 * 60, 13 * 60] },
  5: { abre: 9 * 60, fecha: 20 * 60, almoco: [12 * 60, 13 * 60] },
  6: { abre: 8 * 60, fecha: 14 * 60 },
};

export const INTERVALO_SLOTS = 15;
export const WHATSAPP_BARBEARIA = '5579999999999';
