import { Injectable, effect, signal } from '@angular/core';
import { Agendamento, StatusAgendamento } from '../models/tipos';
import { BARBEIROS, FUNCIONAMENTO, INTERVALO_SLOTS, SERVICOS } from '../data/barbearia';
import { deIso, hoje, paraIso, proximosDias } from '../utils/datas';

const CHAVE = 'agenda-barbearia';

export interface Horario {
  inicio: number;
  barbeiroId: number;
}

@Injectable({ providedIn: 'root' })
export class AgendaService {
  agendamentos = signal<Agendamento[]>(this.carregar());

  constructor() {
    effect(() => localStorage.setItem(CHAVE, JSON.stringify(this.agendamentos())));
  }

  doDia(data: string, barbeiroId?: number) {
    return this.agendamentos()
      .filter(a => a.data === data && (!barbeiroId || a.barbeiroId === barbeiroId))
      .sort((a, b) => a.inicio - b.inicio);
  }

  barbeiroTrabalha(barbeiroId: number, data: string) {
    const dia = deIso(data).getDay();
    const barbeiro = BARBEIROS.find(b => b.id === barbeiroId);
    return !!FUNCIONAMENTO[dia] && barbeiro?.folga !== dia;
  }

  /**
   * Retorna os horários em que dá pra encaixar um atendimento com essa duração.
   * Se barbeiroId for null, considera qualquer barbeiro livre.
   */
  horariosLivres(data: string, duracao: number, barbeiroId: number | null): Horario[] {
    const config = FUNCIONAMENTO[deIso(data).getDay()];
    if (!config || duracao === 0) return [];

    const barbeiros = barbeiroId ? [barbeiroId] : BARBEIROS.map(b => b.id);
    const agora = new Date();
    const minimo = data === hoje() ? agora.getHours() * 60 + agora.getMinutes() + 30 : 0;

    const livres: Horario[] = [];

    for (let inicio = config.abre; inicio + duracao <= config.fecha; inicio += INTERVALO_SLOTS) {
      if (inicio < minimo) continue;

      const fim = inicio + duracao;
      if (config.almoco && inicio < config.almoco[1] && fim > config.almoco[0]) continue;

      const livre = barbeiros.find(
        id => this.barbeiroTrabalha(id, data) && !this.temConflito(id, data, inicio, fim)
      );
      if (livre) livres.push({ inicio, barbeiroId: livre });
    }

    return livres;
  }

  agendar(dados: Omit<Agendamento, 'id' | 'status'>) {
    // confere de novo pra não marcar dois clientes no mesmo horário
    if (this.temConflito(dados.barbeiroId, dados.data, dados.inicio, dados.inicio + dados.duracao)) {
      throw new Error('Esse horário acabou de ser ocupado');
    }

    const novo: Agendamento = { ...dados, id: Date.now(), status: 'agendado' };
    this.agendamentos.update(lista => [...lista, novo]);
    return novo;
  }

  alterarStatus(id: number, status: StatusAgendamento) {
    this.agendamentos.update(lista => lista.map(a => (a.id === id ? { ...a, status } : a)));
  }

  doCliente(telefone: string) {
    const numeros = telefone.replace(/\D/g, '');
    return this.agendamentos()
      .filter(a => a.telefone.replace(/\D/g, '') === numeros)
      .sort((a, b) => (a.data + a.inicio).localeCompare(b.data + b.inicio));
  }

  private temConflito(barbeiroId: number, data: string, inicio: number, fim: number) {
    return this.agendamentos().some(
      a =>
        a.barbeiroId === barbeiroId &&
        a.data === data &&
        a.status !== 'cancelado' &&
        inicio < a.inicio + a.duracao &&
        fim > a.inicio
    );
  }

  private carregar(): Agendamento[] {
    try {
      const salvo = localStorage.getItem(CHAVE);
      if (salvo) return JSON.parse(salvo);
    } catch {}
    return this.gerarExemplos();
  }

  // cria alguns agendamentos falsos pra agenda não começar vazia
  private gerarExemplos(): Agendamento[] {
    const nomes = ['Lucas', 'Matheus', 'André', 'Thiago', 'Felipe', 'Bruno', 'Diego', 'Vitor', 'Henrique', 'Gabriel'];
    const lista: Agendamento[] = [];
    let id = 1;

    proximosDias(7).forEach((dia, d) => {
      const data = paraIso(dia);
      const config = FUNCIONAMENTO[dia.getDay()];
      if (!config) return;

      BARBEIROS.forEach((barbeiro, b) => {
        if (!this.barbeiroTrabalha(barbeiro.id, data)) return;

        for (let inicio = config.abre; inicio < config.fecha; inicio += 60) {
          const sorteio = (d * 7 + b * 13 + inicio / 60) % 5;
          if (sorteio > 1) continue;
          if (config.almoco && inicio >= config.almoco[0] && inicio < config.almoco[1]) continue;

          const servico = SERVICOS[(d + b + inicio / 60) % 3];
          lista.push({
            id: id++,
            barbeiroId: barbeiro.id,
            servicos: [servico.id],
            data,
            inicio,
            duracao: servico.duracao,
            valor: servico.preco,
            cliente: nomes[(d * 3 + b * 5 + inicio / 60) % nomes.length],
            telefone: '(79) 90000-0000',
            status: 'agendado',
          });
        }
      });
    });

    return lista;
  }
}
