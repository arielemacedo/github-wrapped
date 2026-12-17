# GitHub Wrapped

Retrospectiva pública do GitHub em cinco capítulos, desenvolvida para a disciplina Programação para Internet II do IFPI

**[Acessar aplicação](https://github-wrapped-rust.vercel.app)** · [Plano e aprendizados](PLANO.md) · [Enunciado](atividade-github-wrapped.md)

## Funcionalidades

- Geração e atualização de retrospectivas, com dados persistidos no Supabase
- Números do perfil, top 5 linguagens, repositório destaque, ritmo e resumo
- Player com avanço a cada 7 segundos, barra de progresso e navegação por setas, clique, toque e deslize
- Espaço para pausar/continuar e pausa enquanto segura a tela no celular
- Reações persistidas e ranking dos mais vistos e mais reagidos
- Compartilhamento por link, modal ou página completa, imagem PNG e envio pelo aparelho quando compatível
- Login com GitHub e área privada Meus Wrappeds

O ritmo considera até 300 eventos públicos dos últimos 30 dias, no fuso de Brasília. As demais métricas retratam os dados atuais consultados; o ano identifica a edição, definida em `lib/config.ts`

## Executar localmente

Requisitos: Node.js 22, npm e um projeto Supabase

```powershell
npm ci
Copy-Item .env.example .env.local
```

Preencha `.env.local` antes de iniciar. Para um banco novo, execute `supabase/schema.sql` no SQL Editor do Supabase; se já possui as tabelas iniciais, aplique a migração de autenticação em `supabase/migrations/20261216_user_wrappeds.sql`

```powershell
npm run dev -- --port 3000
```

Abra http://localhost:3000

| Variável | Uso |
| --- | --- |
| `SUPABASE_URL` | URL do projeto Supabase |
| `SUPABASE_SECRET_KEY` | Chave secreta para operações no banco, somente no servidor |
| `SUPABASE_PUBLISHABLE_KEY` | Chave pública do cliente de autenticação |
| `SITE_URL` | Origem do aplicativo para retorno do login; localmente `http://localhost:3000` |
| `GITHUB_TOKEN` | Opcional, autentica consultas à API pública do GitHub |
| `NEXT_PUBLIC_SITE_URL` | Opcional, endereço público usado na cópia do link e na imagem; o padrão é o domínio publicado acima |

Não versione `.env.local` nem use `NEXT_PUBLIC_` nas chaves secretas

## Login e publicação

No Supabase Auth, habilite o provedor GitHub com o Client ID e o Client secret do OAuth App. No GitHub, use a URL de callback fornecida pelo Supabase, no formato `https://SEU-PROJETO.supabase.co/auth/v1/callback`

No Supabase, configure a Site URL e permita `http://localhost:3000/auth/callback` e `https://SEU-DOMINIO/auth/callback` nas Redirect URLs

Na Vercel, importe o repositório, configure as variáveis e defina `SITE_URL` com o domínio de produção. Ao alterar variáveis, faça uma nova publicação. O próprio Next.js executa o backend; o banco permanece no Supabase

Meus Wrappeds associa as retrospectivas geradas enquanto a conta está conectada. As retrospectivas compartilhadas continuam públicas

## Requisitos do Next.js → arquivos

| # | Requisito | Arquivos |
| --- | --- | --- |
| 1 | Sistema de Roteamento | `app/(site)/page.tsx`, `app/(site)/ranking/page.tsx`, `app/(site)/[usuario]/page.tsx`, `app/(site)/[usuario]/(stories)/[tela]/page.tsx`, `app/(site)/[usuario]/compartilhar/page.tsx`, `app/(site)/[usuario]/@modal/(.)compartilhar/page.tsx` |
| 2 | Sistema de Layouts | `app/layout.tsx`, `app/(site)/[usuario]/layout.tsx`, `app/(site)/[usuario]/(stories)/layout.tsx` |
| 3 | Sistema de Navegação | `components/player/auto-advance.tsx` (`useRouter`, teclado), `components/player/auto-advance.tsx` (`<Link>`) |
| 4 | Loading e Streaming | `app/(site)/[usuario]/loading.tsx`, `app/(site)/[usuario]/(stories)/[tela]/loading.tsx`, `app/(site)/ranking/page.tsx` (`<Suspense>`), `app/(site)/page.tsx` (`<Suspense>`) |
| 5 | Tratamento de Erros | `app/(site)/error.tsx`, `app/(site)/[usuario]/not-found.tsx`, `app/(site)/[usuario]/(stories)/[tela]/not-found.tsx`, `app/(site)/[usuario]/error.tsx`, `app/(site)/[usuario]/(stories)/[tela]/error.tsx`, `app/(site)/ranking/error.tsx` |
| 6 | Server Components | `app/(site)/page.tsx`, `app/(site)/ranking/page.tsx`, `app/(site)/[usuario]/page.tsx`, `app/(site)/[usuario]/(stories)/[tela]/page.tsx` |
| 7 | Busca de Dados | `lib/github.ts`, `lib/metrics.ts`, `lib/supabase.ts`, `lib/wrapped.ts`, `lib/ranking.ts` |
| 8 | Sistema de Cache | `lib/github.ts`, `lib/wrapped.ts`, `lib/ranking.ts` (`'use cache'`, `cacheLife`, `cacheTag`) |
| 9 | Server Actions | `lib/actions.ts` (`gerarWrapped`, `reagir`, `atualizarWrapped`, `updateTag`) |
| 10 | API Routes | `app/api/wrapped/[usuario]/route.ts` (`GET`), `app/api/wrapped/[usuario]/view/route.ts` (`POST`) |
| Bônus | Login com GitHub | `proxy.ts`, `app/(site)/entrar/page.tsx`, `app/auth/callback/route.ts`, `app/(site)/meus-wrappeds/page.tsx`, `lib/auth.ts`, `lib/auth-actions.ts` |

## Adicional: retrospectiva em imagem

O compartilhamento oferece uma prévia do card com avatar, nome, edição e principais métricas, gerada no navegador com Canvas e exportada em PNG. É possível baixar a imagem ou abrir o menu de compartilhamento do aparelho quando o navegador permite compartilhar arquivos

O link copiado leva à capa pública da retrospectiva. A tela de compartilhamento abre como modal pela navegação interna e como página completa no acesso direto. A geração da imagem está em `components/share-image-actions.tsx`, e a cópia do link em `components/share-link-form.tsx`

## Organização e dados

- `app/`: páginas, layouts, estados de carregamento/erro e Route Handlers
- `components/`: interface, player e formulários
- `lib/`: consultas no servidor, cálculos, cache, autenticação e Server Actions
- `supabase/`: esquema e migrações; tabelas `wrapped`, `reactions` e `user_wrappeds`, com RLS e incremento atômico de visualizações

O grupo `(stories)` posiciona o layout persistente acima de `[tela]`, sem alterar a URL. As métricas são calculadas na geração e lidas do banco pelos capítulos. Reações e ranking têm cache invalidado após as alterações relacionadas

`GET /api/wrapped/[usuario]` consulta a edição salva, com 404 quando ausente; `POST /api/wrapped/[usuario]/view` registra uma abertura do player. Visualizações não representam pessoas únicas, e as reações não possuem limite por visitante

## Verificação

```powershell
npm run lint
npm run build
```
