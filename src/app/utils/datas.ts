const DIAS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

export function paraIso(data: Date) {
  const m = String(data.getMonth() + 1).padStart(2, '0');
  const d = String(data.getDate()).padStart(2, '0');
  return `${data.getFullYear()}-${m}-${d}`;
}

export function deIso(iso: string) {
  const [a, m, d] = iso.split('-').map(Number);
  return new Date(a, m - 1, d);
}

export function hoje() {
  return paraIso(new Date());
}

export function proximosDias(qtd: number) {
  const lista: Date[] = [];
  const base = new Date();
  for (let i = 0; i < qtd; i++) {
    lista.push(new Date(base.getFullYear(), base.getMonth(), base.getDate() + i));
  }
  return lista;
}

export function hora(minutos: number) {
  const h = String(Math.floor(minutos / 60)).padStart(2, '0');
  const m = String(minutos % 60).padStart(2, '0');
  return `${h}:${m}`;
}

export function nomeDia(data: Date) {
  return DIAS[data.getDay()];
}

export function dataCurta(data: Date) {
  return `${data.getDate()} ${MESES[data.getMonth()]}`;
}

export function dataExtenso(iso: string) {
  const d = deIso(iso);
  return `${nomeDia(d)}, ${dataCurta(d)}`;
}
