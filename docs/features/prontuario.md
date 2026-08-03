# Contexto do projeto

Projeto: Sencia Clínica — sistema de gestão de consultório de psicologia.
Stack: Laravel (back-end) + React (front-end), mesmo projeto, sem separação
de repositórios. Banco: MySQL via Docker/Sail.

Já existem (ou vou criar antes desta tarefa): módulo de Pacientes (CRUD
básico) e módulo de Agenda/Sessões.

# Tarefa

Implementar o módulo de **Prontuário do Paciente**, composto por dois
sub-recursos com comportamento diferente entre si:

1. **Anamnese** — ficha única por paciente, preenchida na primeira sessão,
   editável depois.
2. **Check-in de sessão** — um registro por sessão a partir da 2ª sessão,
   formando uma timeline no prontuário do paciente.

## Modelo de dados

- `anamneses`: relação 1:1 com `patients`. Campos fixos (ver seção
  "Campos da anamnese" abaixo) + uma coluna `extra_fields` (JSON) para
  campos adicionais que o profissional pode querer no futuro, sem precisar
  de migration nova a cada ajuste.
- `session_checkins`: relação N:1 com `patients`, e opcionalmente vinculada
  a uma `session_id` (se veio do fluxo da Agenda). Um paciente tem várias
  check-ins, ordenadas por data.

## Campos da anamnese

Identificação: nome, nome social, idade, gênero, data de nascimento,
escolaridade, profissão/ocupação, estado civil, raça/cor.

Composição familiar: lista dinâmica de { nome, idade, parentesco,
profissão/ocupação, faz atendimento psicológico (bool) }.

Demandas psicológicas: queixa principal, desde quando, situações onde
percebe, rede de apoio, já fez acompanhamento antes (e por quanto tempo),
o que espera da psicoterapia.

Objetivos de vida do paciente: texto livre.

Tratamento e medicação: tratamento/medicação em uso, uso de álcool/drogas.

Percepções durante o atendimento (checklist sim/não): choro frequente,
queixa de tristeza/solidão, pensamento organizado, linguagem coerente,
risco de suicídio. Mais um campo de observações livre.

O campo "risco de suicídio" precisa ser destacável visualmente (ex: badge
de alerta) onde a anamnese aparecer resumida.

## Campos do check-in de sessão

Humor do paciente (seleção por chip/tag, não texto livre), principal
demanda da sessão (texto curto), como chegou (chip/tag), como saiu
(chip/tag), feedback/observações (texto livre, opcional).

## Navegação e layout

- Prontuário NÃO é item de menu próprio — vive dentro da Ficha do Paciente,
  como uma aba "Prontuário" (ao lado de "Dados Cadastrais" e
  "Financeiro/Sessões").
- Dentro da aba Prontuário: bloco de Anamnese no topo (colapsado por
  padrão, mostrando resumo + badge de risco se houver; expande ao clicar),
  seguido da Timeline de check-ins (mais recente primeiro, cards
  compactos que expandem em "ver mais").
- Se a anamnese ainda não existe, o bloco do topo vira estado vazio com
  botão "Preencher anamnese".
- Formulário de anamnese: tela cheia ou modal full-screen, dividido em
  steps/seções (Identificação → Família → Demandas → Percepções), com
  salvar progresso parcial entre seções.
- Formulário de check-in: modal/drawer sobre a ficha do paciente (não
  navega pra URL separada). Dois pontos de entrada: botão "+ Novo
  registro" na timeline, e um atalho ao marcar uma sessão como
  "Realizado" na Agenda (pré-vincula à sessão/data).
- Responsivo: abas da ficha do paciente viram dropdown/scroll horizontal
  em telas mobile.

## O que fazer nesta etapa

1. Migrations para `anamneses` e `session_checkins`.
2. Models Eloquent com as relações (`Patient hasOne Anamnesis`,
   `Patient hasMany SessionCheckins`).
3. Controllers + rotas de API (REST) para CRUD dos dois recursos.
4. Componentes React: bloco de resumo da anamnese, formulário de
   anamnese em steps, timeline de check-ins, modal de check-in.
5. Validação de back-end nos campos obrigatórios (nome, idade — os
   demais podem ser opcionais, já que o profissional preenche aos
   poucos).

Antes de começar a codar, me mostra o plano de migrations/models que você
vai criar pra eu validar, e só depois parte pra implementação.
