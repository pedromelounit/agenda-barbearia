import { Component, computed, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { AgendaService } from '../../services/agenda';
import { BARBEIROS, SERVICOS } from '../../data/barbearia';
import { StatusAgendamento } from '../../models/tipos';
import { dataExtenso, hoje, hora, nomeDia, paraIso, proximosDias } from '../../utils/datas';

@Component({
  selector: 'app-painel',
  imports: [CurrencyPipe],
  templateUrl: './painel.html',
  styleUrl: './painel.css',
})
export class Painel {
  agenda = inject(AgendaService);

  hora = hora;
  nomeDia = nomeDia;
  dataExtenso = dataExtenso;

  dias = proximosDias(7).map(d => ({ dia: d, iso: paraIso(d) }));
  data = signal(hoje());
  filtroBarbeiro = signal<number | null>(null);

  barbeirosVisiveis = computed(() =>
    BARBEIROS.filter(b => !this.filtroBarbeiro() || b.id === this.filtroBarbeiro())
  );
  todosBarbeiros = BARBEIROS;

  doDia = computed(() =>
    this.agenda.doDia(this.data()).filter(a => !this.filtroBarbeiro() || a.barbeiroId === this.filtroBarbeiro())
  );

  resumo = computed(() => {
    const ativos = this.doDia().filter(a => a.status !== 'cancelado');
    return {
      atendimentos: ativos.length,
      concluidos: ativos.filter(a => a.status === 'concluido').length,
      previsto: ativos.reduce((t, a) => t + a.valor, 0),
      recebido: ativos.filter(a => a.status === 'concluido').reduce((t, a) => t + a.valor, 0),
    };
  });

  doBarbeiro(id: number) {
    return this.doDia().filter(a => a.barbeiroId === id);
  }

  trabalha(id: number) {
    return this.agenda.barbeiroTrabalha(id, this.data());
  }

  nomesServicos(ids: number[]) {
    return SERVICOS.filter(s => ids.includes(s.id)).map(s => s.nome).join(' + ');
  }

  mudarStatus(id: number, status: StatusAgendamento) {
    this.agenda.alterarStatus(id, status);
  }
}
