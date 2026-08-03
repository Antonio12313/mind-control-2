# Segurança

Sempre utilizar hash bcrypt (via `Hash::make()` do Laravel).
Validar todas as entradas usando Form Requests (`FormRequest`) — nunca validar direto no Controller.
Nunca confiar em dados do cliente (nem do front-end React, nem de query params, nem de payloads).

---

# Documentação

Toda nova funcionalidade importante deve conter comentários apenas quando realmente necessários.
Preferir código autoexplicativo (nomes de métodos, classes e variáveis claros — tanto no PHP quanto no React/TypeScript).

---

# Testes

Priorizar testes em Services (classes de regra de negócio, fora dos Controllers).
Não testar apenas Controllers/Rotas — Controller deve ser fino, a lógica testável fica no Service.
Usar PHPUnit ou Pest para o backend; testar hooks/lógica isolada do React quando fizer sentido (Testing Library).

---

# Docker

Sempre considerar ambiente Docker (Laravel Sail ou docker-compose próprio).
Nunca utilizar caminhos absolutos — usar variáveis de ambiente (`.env`) e paths relativos/config do Laravel (`storage_path()`, `base_path()`, etc).

---

# Objetivo do código

Antes de gerar qualquer código pergunte mentalmente:
É simples?
É legível?
É fácil de manter?
Segue o padrão do projeto (PSR-12 no PHP, convenções do projeto no React)?
Existe solução mais elegante?
Se alguma resposta for "não", reescreva.

---

# IA

Ao modificar qualquer arquivo:
- respeitar a arquitetura existente (padrão MVC do Laravel + estrutura de componentes do React)
- não mudar padrões já adotados
- não adicionar bibliotecas/pacotes (composer ou npm) sem necessidade
- evitar código duplicado
- reutilizar componentes React existentes
- reutilizar Services existentes (classes de regra de negócio do Laravel)
- reutilizar DTOs/Resources existentes (API Resources do Laravel para moldar as respostas consumidas pelo React)

Nunca fazer grandes refatorações sem solicitação explícita.
Nunca alterar APIs (rotas/endpoints) existentes sem necessidade.
Sempre preservar compatibilidade entre backend (Laravel) e frontend (React).
