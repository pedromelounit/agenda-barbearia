import { Component, computed, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AgendaService } from '../../services/agenda';
import { BARBEIROS, SERVICOS } from '../../data/barbearia';
import { Agendamento } from '../../models/tipos';
import { dataExtenso, hoje, hora } from '../../utils/datas';

@Component({
  selector: 'app-meus-horarios',
  imports: [CurrencyPipe, FormsModule, RouterLink],
  templateUrl: './meus-horarios.html',
  styleUrl: './meus-horarios.css',
})
export class MeusHorarios {
  private agenda = inject(AgendaService);

  hora = hora;
  dataExtenso = dataExtenso;

  telefone = signal('');
  buscou = signal(false);

  agendamentos = computed(() => (this.buscou() ? this.agenda.doCliente(this.telefone()) : []));
  proximos = computed(() => this.agendamentos().filter(a => a.data >= hoje() && a.status === 'agendado'));
  anteriores = computed(() => this.agendamentos().filter(a => !this.proximos().includes(a)));

  buscar() {
    if (this.telefone().replace(/\D/g, '').length >= 10) {
      this.buscou.set(true);
    }
  }

  cancelar(a: Agendamento) {
    if (confirm(`Cancelar o horário de ${dataExtenso(a.data)} às ${hora(a.inicio)}?`)) {
      this.agenda.alterarStatus(a.id, 'cancelado');
    }
  }

  nomeBarbeiro(id: number) {
    return BARBEIROS.find(b => b.id === id)?.nome;
  }

  nomesServicos(ids: number[]) {
    return SERVICOS.filter(s => ids.includes(s.id)).map(s => s.nome).join(' + ');
  }
}
