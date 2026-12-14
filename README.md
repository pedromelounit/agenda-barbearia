# Navalha Barbearia – Agendamento Online em Angular

Sistema de agendamento para barbearia: o cliente escolhe os serviços, o barbeiro e um horário livre,
e o barbeiro acompanha a agenda do dia em um painel.

Projeto de estudo feito com Angular. A barbearia e os dados são fictícios.

🔗 **Acesse:** https://pedromelounit.github.io/agenda-barbearia/

## Funcionalidades

**Para o cliente**
- Agendamento em 4 etapas: serviço → barbeiro → dia e horário → dados
- Pode escolher mais de um serviço; duração e valor são somados automaticamente
- Só mostra horários em que o atendimento inteiro cabe (considera duração, almoço, fechamento, folga do barbeiro e horários já ocupados)
- Opção "qualquer barbeiro", que encaixa no primeiro barbeiro livre
- Dias lotados ou fechados aparecem desabilitados
- Comprovante do agendamento e botão para avisar pelo WhatsApp
- Página "Meus horários": consulta pelo telefone e cancelamento

**Para o barbeiro**
- Painel com a agenda do dia separada por barbeiro
- Marcar atendimento como concluído ou cancelado
- Resumo do dia: atendimentos, valor previsto e valor recebido

## Como os horários livres são calculados
A lógica fica em `AgendaService.horariosLivres()`. Para cada horário a partir da abertura (de 15 em 15 minutos),
o sistema verifica se o atendimento termina antes do fechamento, se não cruza o horário de almoço,
se o barbeiro trabalha naquele dia e se não há conflito com outro agendamento:

```ts
inicio < outro.inicio + outro.duracao && fim > outro.inicio
```

## Tecnologias
- Angular 22 (standalone components, signals, `computed`, `effect`)
- Novo control flow (`@if`, `@for`, `@switch`)
- TypeScript
- Angular Router
- `localStorage` para guardar os agendamentos
- CSS puro, responsivo

## Estrutura
```
src/app
├── components/header
├── pages/
│   ├── agendar/        → fluxo de agendamento em etapas
│   ├── meus-horarios/  → consulta e cancelamento pelo cliente
│   └── painel/         → agenda do barbeiro
├── services/agenda.ts  → regras de horários e agendamentos
├── data/barbearia.ts   → serviços, barbeiros e horário de funcionamento
├── models/tipos.ts
└── utils/datas.ts
```

## Como rodar
```bash
npm install
npm start
```
Depois abra `http://localhost:4200`.

## Publicação
```bash
npm run build
```
O build vai para a pasta `docs`, publicada pelo GitHub Pages.

## Autor
**Pedro Melo** – Estudante de Ciência da Computação (Unit)
[@dev.pmelo](https://instagram.com/dev.pmelo)
