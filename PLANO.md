# Plano — GitHub Wrapped

**Status:** Implementação publicada; vídeo gravado, publicação do vídeo e entrega a confirmar

## Objetivo

Construir uma retrospectiva pública do GitHub com Next.js 16, App Router, TypeScript, Tailwind CSS e Supabase, sem backend separado, publicada na Vercel.

Requisitos completos em [`atividade-github-wrapped.md`](atividade-github-wrapped.md).

## Resumo de progresso

| Etapa | Recurso / Escopo | Status |
| --- | --- | --- |
| 0 | Preparação e banco de dados | Concluído |
| 1 | Sistema de roteamento | Concluído |
| 2 | Sistema de layouts | Concluído |
| 3 | Sistema de navegação | Concluído |
| 4 | Loading e streaming | Concluído |
| 5 | Tratamento de erros | Concluído |
| 6 | Server Components | Concluído |
| 7 | Busca de dados | Concluído |
| 8 | Sistema de cache | Concluído |
| 9 | Server Actions | Concluído |
| 10 | API Routes | Concluído |
| Bônus | Login com GitHub (`proxy.ts` + Meus Wrappeds) | Concluído |

---

## Preparação

- **Planejado:** criar base Next.js 16 com TypeScript, Cache Components habilitado, ESLint, `.env.example` e `supabase/schema.sql` com `wrapped`, `reactions`, RLS e função `increment_views`.
- **Implementado:** projeto Next.js 16.5.1 configurado; `supabase/schema.sql` executado no Supabase; `GITHUB_TOKEN` e `SUPABASE_SECRET_KEY` restritos ao servidor; `tsconfig.json` ajustado com `typeRoots` local.
- **Verificação:** `npm run lint` e `npm run build` passando sem erros.

## 1. Sistema de roteamento

- **Planejado:** criar `/`, `/ranking`, `/[usuario]`, `/[usuario]/[tela]` no grupo `(site)` e `/[usuario]/compartilhar` como página completa e modal interceptado (`@modal`).
- **Implementado:** rotas estáticas, dinâmicas, route groups `(site)` e `(stories)`, e intercepting route em `app/(site)/[usuario]/@modal/(.)compartilhar/page.tsx`.
- **Verificação:** navegação direta, abertura do modal por `Link`, fechamento com `Escape` e `build` validados.

> **Aprendizado:** pastas entre parênteses (`(site)`, `(stories)`) organizam arquivos sem entrar na URL; rotas fixas têm prioridade sobre dinâmicas (`compartilhar` sobre `[tela]`); `@modal` + `(.)compartilhar` abre o modal ao navegar por `Link` e exibe a página completa no acesso direto ou refresh.

## 2. Sistema de layouts

- **Planejado:** layout raiz com `metadata` e `next/font`, e layout persistente do player entre os cinco capítulos para a barra de progresso não remontar.
- **Implementado:** `app/layout.tsx` com fonte Geist, cabeçalho e rodapé compartilhados; `app/(site)/[usuario]/(stories)/layout.tsx` compartilhado pelos capítulos; layout paralelo em `app/(site)/[usuario]/layout.tsx`.
- **Verificação:** persistência da pausa e das barras entre capítulos conferida no navegador.

> **Aprendizado:** `layout.tsx` preserva a estrutura e o estado entre trocas de `page.tsx` filhas (`children`). Isolar o player no grupo `(stories)` manteve a barra e a pausa intactas ao trocar de capítulo, sem afetar a capa nem a página de compartilhamento.

## 3. Sistema de navegação

- **Planejado:** `<Link>` entre as telas e `useRouter` para avanço automático e atalhos de teclado (setas `←` e `→`).
- **Implementado:** links de anterior/próximo nos cinco capítulos; `components/player/auto-advance.tsx` com avanço a cada 7 segundos, pausa/continuação, parada no resumo e navegação por `keydown` bloqueada em inputs e com modal aberto.
- **Verificação:** cliques, setas, limites dos capítulos, pausa e bloqueio durante o modal validados no navegador.

> **Aprendizado:** `useRouter` permite navegação programática a partir de eventos de teclado e temporizadores no Client Component, enquanto `Link` cuida da navegação declarativa. Limpar o listener de `keydown` no cleanup do efeito evita disparos duplicados.

## 4. Loading e streaming

- **Planejado:** `loading.tsx` nas telas da retrospectiva e pelo menos dois `<Suspense>` independentes na Home ou no Ranking.
- **Implementado:** `loading.tsx` na capa e nos capítulos; dois `<Suspense>` independentes em `app/(site)/ranking/page.tsx` (Mais vistos e Mais reagidos) e `<Suspense>` na Home, `/entrar` e `/meus-wrappeds`.
- **Verificação:** fallbacks e carregamento independente validados em `/ranking` e nos capítulos.

> **Aprendizado:** separar listas independentes em blocos `<Suspense>` próprios permite que cada seção faça streaming e exiba seu fallback sem bloquear a outra.

## 5. Tratamento de erros

- **Planejado:** `notFound()` com `not-found.tsx` para usuário inexistente ou tela inválida, e `error.tsx` com "Tentar de novo" para falhas e limite da API.
- **Implementado:** `not-found.tsx` na capa e em `[tela]`; `error.tsx` em `[usuario]`, `[tela]`, `ranking` e `meus-wrappeds` usando `retry()`.
- **Verificação:** usuário inexistente, capítulo inválido e recuperação pelo botão "Tentar de novo" testados.

> **Aprendizado:** `notFound()` direciona respostas 404 ou capítulos inválidos para `not-found.tsx`, enquanto `error.tsx` (Client Component obrigatório no Next.js) captura falhas de execução/API e oferece recuperação sem quebrar o layout.

## 6. Server Components

- **Planejado:** manter leituras e renderização de dados no servidor, limitando `'use client'` ao player, reações, formulário e `error.tsx`.
- **Implementado:** busca de perfil, repositórios, eventos, ranking e retrospectivas exclusivamente em Server Components e módulos `server-only` em `lib/`.
- **Verificação:** fronteiras servidor/cliente conferidas e `build` validado.

> **Aprendizado:** Server Components executam consultas com `await` direto no servidor sem enviar tokens ou lógica de banco ao navegador; `'use client'` fica restrito à interatividade.

## 7. Busca de dados

- **Planejado:** funções em `lib/github.ts`, `lib/supabase.ts` e `lib/metrics.ts` no servidor; paginação de repositórios e eventos (até 300 nos últimos 30 dias); cálculo e persistência única das métricas.
- **Implementado:** `lib/github.ts` com paginação via cabeçalho `Link` e validação de username; `lib/metrics.ts` calculando estrelas, top 5 linguagens, repositório destaque e ritmo no fuso `America/Sao_Paulo`; `lib/wrapped.ts` salvando e lendo do Supabase.
- **Verificação:** cenários reais e controlados de paginação, listas vazias, fuso horário e gravação no Supabase validados.

> **Aprendizado:** separar coleta e cálculo mantém as telas lendo sempre do banco, economizando o limite da API do GitHub; na geração, o perfil é consultado primeiro, `Promise.all` busca repositórios e eventos em paralelo e os cálculos acontecem depois.

## 8. Sistema de cache

- **Planejado:** `'use cache'`, `cacheLife` e `cacheTag` nas chamadas ao GitHub e no ranking, com invalidação ao reagir, visualizar e atualizar.
- **Implementado:** `cacheLife("minutes")` e tags `github-{usuario}`, `wrapped-{usuario}` e `ranking` em `lib/github.ts`, `lib/wrapped.ts` e `lib/ranking.ts`; botão Atualizar invalidando o cache do GitHub antes de regerar.
- **Verificação:** reutilização de cache, atualização sem zerar `views`/`reactions` e atualização do ranking conferidos.

> **Aprendizado:** `cacheTag` identifica entradas de cache público (sem `cookies()` ou `headers()`) e `updateTag` descarta apenas a cópia desatualizada após uma mutação, mantendo os dados persistidos no banco.

## 9. Server Actions

- **Planejado:** `gerarWrapped` (salvar e redirecionar), `reagir` (com `useActionState` e estado pendente) e `atualizarWrapped`, chamando `updateTag` após salvar.
- **Implementado:** `lib/actions.ts` com validação de entrada, persistência no Supabase, `updateTag` e redirecionamento; formulários da Home, Resumo (reações) e Atualizar integrados com `useActionState`.
- **Verificação:** geração real, reações (`fogo`, `palmas`, `uau`), atualização e redirecionamento testados no navegador e no Supabase.

> **Aprendizado:** Server Actions conectam formulários do cliente diretamente a mutações seguras no servidor, expondo estado pendente via `useActionState` e invalidando o cache logo após a escrita.

## 10. API Routes

- **Planejado:** `GET /api/wrapped/[usuario]` devolvendo o JSON salvo (ou 404) e `POST /api/wrapped/[usuario]/view` incrementando visualizações de forma atômica.
- **Implementado:** `app/api/wrapped/[usuario]/route.ts` e `app/api/wrapped/[usuario]/view/route.ts` usando `increment_views` no Supabase e `revalidateTag(..., { expire: 0 })`; `ViewTracker` no layout do player.
- **Verificação:** respostas 200/404/405 e concorrência de múltiplos POSTs simultâneos validadas.

> **Aprendizado:** Route Handlers expõem endpoints HTTP padrão e usam `revalidateTag` (em vez de `updateTag`, que é exclusivo de Server Actions) para atualizar o cache após o incremento atômico.

## Bônus escolhido — Login com GitHub

- **Planejado:** Supabase Auth com provedor GitHub, área protegida "Meus Wrappeds" e `proxy.ts` protegendo a rota.
- **Implementado:** login/logout em `app/(site)/entrar/page.tsx`, callback em `app/auth/callback/route.ts`, proteção de `/meus-wrappeds` em `proxy.ts`, área privada em `app/(site)/meus-wrappeds/page.tsx` e migração `supabase/migrations/20261216_user_wrappeds.sql`.
- **Verificação:** redirecionamento sem sessão, callback, `lint` e `build` validados.

> **Aprendizado:** `proxy.ts` valida a sessão via `@supabase/ssr` antes de renderizar rotas protegidas, mantendo públicas as retrospectivas compartilhadas, enquanto a associação dos Wrappeds à conta autenticada acontece na lógica de geração.

---

## Adicionais de experiência

- Navegação por toque: tocar à direita avança e à esquerda retorna, respeitando botões, links e limites dos capítulos
- Navegação por deslize horizontal, com cancelamento em gestos com dois dedos ou interrompidos
- Segurar a tela pausa o progresso; soltar retoma, preservando a pausa manual e sem trocar o capítulo após um toque prolongado
- Compartilhamento em imagem PNG, com prévia, download e envio pelo menu do aparelho quando compatível

> **Aprendizado:** aprendi a diferenciar toque, deslize e toque prolongado para controlar a navegação e a pausa sem interferir nos botões. Usei Canvas, uma área de desenho do HTML controlada por JavaScript, para montar o card e gerar uma imagem PNG. Também entendi que compartilhar arquivos pelo menu do aparelho depende da compatibilidade do navegador, por isso mantive a opção de baixar a imagem

## Configurações do projeto

- **Player:** 7 segundos por tela
- **Edição da retrospectiva:** `WRAPPED_YEAR` em `lib/config.ts` (`2026`)
- **Ritmo:** fuso de Brasília (`America/Sao_Paulo`), informado na interface
- **Vídeo:** até 10 minutos
- **Estilização:** variáveis CSS para manter cores consistentes, agrupamento de informações relacionadas e layouts adaptados para computador e celular, reutilizando estilos em botões, cartões e navegação

## Entregáveis finais

- [x] Código no repositório com `PLANO.md` e `supabase/schema.sql`
- [x] Atualizar `README.md` com a tabela `requisito → arquivo(s)`
- [x] `npm run lint` e `npm run build` passando sem erros
- [x] Deploy na Vercel com variáveis de ambiente configuradas — https://github-wrapped-rust.vercel.app
- [x] Vídeo gravado
- [ ] Publicar o vídeo no YouTube e entregar os links no Classroom
