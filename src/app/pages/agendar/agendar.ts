import { Component, computed, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AgendaService, Horario } from '../../services/agenda';
import { BARBEIROS, FUNCIONAMENTO, SERVICOS, WHATSAPP_BARBEARIA } from '../../data/barbearia';
import { Agendamento } from '../../models/tipos';
import { dataCurta, dataExtenso, hora, nomeDia, paraIso, proximosDias } from '../../utils/datas';

@Component({
  selector: 'app-agendar',
  imports: [CurrencyPipe, FormsModule, RouterLink],
  templateUrl: './agendar.html',
  styleUrl: './agendar.css',
})
export class Agendar {
  private agenda = inject(AgendaService);

  servicos = SERVICOS;
  barbeiros = BARBEIROS;
  hora = hora;
  nomeDia = nomeDia;
  dataCurta = dataCurta;
  dataExtenso = dataExtenso;

  etapa = signal(1);
  selecionados = signal<number[]>([]);
  barbeiroId = signal<number | null>(null); // null = qualquer um
  data = signal<string>('');
  horario = signal<Horario | null>(null);
  nome = signal('');
  telefone = signal('');
  erro = signal('');
  confirmado = signal<Agendamento | null>(null);

  duracaoTotal = computed(() =>
    this.servicos.filter(s => this.selecionados().includes(s.id)).reduce((t, s) => t + s.duracao, 0)
  );

  valorTotal = computed(() =>
    this.servicos.filter(s => this.selecionados().includes(s.id)).reduce((t, s) => t + s.preco, 0)
  );

  dias = computed(() =>
    proximosDias(14).map(dia => {
      const iso = paraIso(dia);
      const aberto = !!FUNCIONAMENTO[dia.getDay()];
      const temVaga = aberto && this.agenda.horariosLivres(iso, this.duracaoTotal(), this.barbeiroId()).length > 0;
      return { dia, iso, disponivel: temVaga, fechado: !aberto };
    })
  );

  horarios = computed(() => {
    if (!this.data()) return [];
    return this.agenda.horariosLivres(this.data(), this.duracaoTotal(), this.barbeiroId());
  });

  turnos = computed(() => {
    const lista = this.horarios();
    return [
      { nome: 'Manhã', horarios: lista.filter(h => h.inicio < 12 * 60) },
      { nome: 'Tarde', horarios: lista.filter(h => h.inicio >= 12 * 60 && h.inicio < 18 * 60) },
      { nome: 'Noite', horarios: lista.filter(h => h.inicio >= 18 * 60) },
    ].filter(t => t.horarios.length > 0);
  });

  nomeBarbeiro(id: number | null | undefined) {
    return this.barbeiros.find(b => b.id === id)?.nome ?? 'Qualquer barbeiro';
  }

  nomesServicos() {
    return this.servicos.filter(s => this.selecionados().includes(s.id)).map(s => s.nome).join(' + ');
  }

  alternarServico(id: number) {
    this.selecionados.update(lista =>
      lista.includes(id) ? lista.filter(s => s !== id) : [...lista, id]
    );
    this.horario.set(null);
  }

  escolherBarbeiro(id: number | null) {
    this.barbeiroId.set(id);
    this.horario.set(null);
    this.irPara(3);
  }

  escolherData(iso: string) {
    this.data.set(iso);
    this.horario.set(null);
  }

  irPara(etapa: number) {
    this.erro.set('');
    this.etapa.set(etapa);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  formatarTelefone(valor: string) {
    const n = valor.replace(/\D/g, '').slice(0, 11);
    const formatado = n.length > 10
      ? n.replace(/(\d{2})(\d{5})(\d{0,4})/, '($1) $2-$3')
      : n.replace(/(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3');
    this.telefone.set(n.length > 2 ? formatado.replace(/-$/, '') : n);
  }

  dadosValidos() {
    return this.nome().trim().length >= 3 && this.telefone().replace(/\D/g, '').length >= 10;
  }

  confirmar() {
    const h = this.horario();
    if (!h || !this.dadosValidos()) return;

    try {
      const novo = this.agenda.agendar({
        barbeiroId: h.barbeiroId,
        servicos: this.selecionados(),
        data: this.data(),
        inicio: h.inicio,
        duracao: this.duracaoTotal(),
        valor: this.valorTotal(),
        cliente: this.nome().trim(),
        telefone: this.telefone(),
      });
      this.confirmado.set(novo);
      this.irPara(5);
    } catch (e) {
      this.erro.set((e as Error).message + '. Escolha outro horário.');
      this.horario.set(null);
      this.irPara(3);
    }
  }

  linkWhatsapp() {
    const a = this.confirmado();
    if (!a) return '';
    const msg =
      `Olá! Acabei de agendar pelo site:\n` +
      `${this.nomesServicos()}\n` +
      `${dataExtenso(a.data)} às ${hora(a.inicio)} com ${this.nomeBarbeiro(a.barbeiroId)}\n` +
      `Nome: ${a.cliente}`;
    return `https://wa.me/${WHATSAPP_BARBEARIA}?text=${encodeURIComponent(msg)}`;
  }

  novoAgendamento() {
    this.selecionados.set([]);
    this.barbeiroId.set(null);
    this.data.set('');
    this.horario.set(null);
    this.confirmado.set(null);
    this.irPara(1);
  }
}
