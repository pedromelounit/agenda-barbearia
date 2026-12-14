export interface Servico {
  id: number;
  nome: string;
  duracao: number; // em minutos
  preco: number;
}

export interface Barbeiro {
  id: number;
  nome: string;
  especialidade: string;
  foto: string;
  folga: number; // dia da semana (0 = domingo)
}

export type StatusAgendamento = 'agendado' | 'concluido' | 'cancelado';

export interface Agendamento {
  id: number;
  barbeiroId: number;
  servicos: number[];
  data: string; // yyyy-mm-dd
  inicio: number; // minutos desde 00:00
  duracao: number;
  valor: number;
  cliente: string;
  telefone: string;
  status: StatusAgendamento;
}
