# GitHub Wrapped

Atividade I — Programação para Internet II, IFPI

Retrospectiva da atividade pública do GitHub com Next.js 16 e Supabase

- [Plano e aprendizados](PLANO.md)
- [Enunciado](atividade-github-wrapped.md)

## Executar localmente

```powershell
npm install
npm run dev -- --port 3001
```

Abra http://localhost:3001

Verificações: `npm run lint` e `npm run build`

## Estrutura

- `app/layout.tsx`: estrutura compartilhada e cabeçalho
- `app/(site)/page.tsx`: página inicial, em `/`
- `app/(site)/ranking/page.tsx`: ranking em `/ranking`, com dois Suspense
  independentes para as listas; consultas e streaming real pendentes do banco
- `app/(site)/[usuario]/page.tsx`: capa com perfil público do GitHub buscado no servidor
- `lib/github.ts`: consulta ao perfil e aos repositórios públicos; módulo restrito
  ao servidor com `server-only`. Repositórios são buscados em páginas de até 100,
  até o cabeçalho Link deixar de informar uma próxima página
- `app/(site)/[usuario]/not-found.tsx`: usuário não encontrado
- `app/(site)/[usuario]/error.tsx`: falha na consulta do perfil, com Tentar de novo
- `app/(site)/[usuario]/loading.tsx`: espera enquanto a página do usuário carrega
- `app/(site)/[usuario]/(stories)/layout.tsx`: estrutura e navegação compartilhadas pelos capítulos
- `app/(site)/[usuario]/(stories)/[tela]/page.tsx`: recebe o usuário e o capítulo pelo endereço
- `app/(site)/[usuario]/(stories)/[tela]/loading.tsx`: espera enquanto o capítulo carrega
- `app/(site)/[usuario]/(stories)/[tela]/not-found.tsx`: mensagem para capítulos
  inválidos, acionada por `notFound()` na página
- `app/(site)/[usuario]/(stories)/[tela]/error.tsx`: falhas inesperadas do capítulo,
  com Tentar de novo usando `retry()`; o player aguarda a recuperação
- `(stories)`: grupo exclusivo dos capítulos, sem alterar a URL; o layout fica
  acima de `[tela]` para ser compartilhado quando o capítulo muda
- `app/(site)/[usuario]/compartilhar/page.tsx`: compartilhamento em página completa
- `app/(site)/[usuario]/layout.tsx`: exibe a página e o slot paralelo `modal`
- `app/(site)/[usuario]/@modal/(.)compartilhar/page.tsx`: intercepta a navegação
  por Link para abrir o compartilhamento como modal
- `components/share-content.tsx`: conteúdo compartilhado pela página e pelo modal
- `components/player/share-modal.tsx`: abertura, foco, Escape e fechamento do modal
- `components/player/auto-advance.tsx`: avanço em 7 segundos, pausa e continuação;
  cinco barras mostram o progresso usando o mesmo temporizador. O player fica
  no layout compartilhado, para no resumo e não conta o tempo em abas ocultas
  As setas ← e → navegam entre os capítulos, inclusive durante a pausa;
  atalhos não atuam em campos de edição ou com o modal aberto
- `lib/chapters.ts`: sequência compartilhada dos cinco capítulos
- `(site)`: grupo que organiza as páginas sem aparecer no endereço
- `app/globals.css`: estilos globais e Tailwind CSS
- `public/`: arquivos estáticos
- `next.config.ts`: configurações do Next.js
- `AGENTS.md`: orientações para desenvolvimento na versão instalada

## Estado atual

Capa com perfil público real do GitHub; capítulos e ranking ainda provisórios,
sem métricas calculadas ou integração com o banco

A função `getGitHubRepositories` está preparada para a próxima etapa de métricas,
mas ainda não é chamada pelas telas. Retorna uma lista vazia para perfis sem
repositórios e `null` para usuário não encontrado ou nome inválido; falhas em
qualquer página interrompem a consulta, sem devolver uma lista parcial

## Configuração da API

A consulta ao perfil funciona sem token. Opcionalmente, configure `GITHUB_TOKEN`
em `.env.local`, usando `.env.example` como referência; nunca use o prefixo
`NEXT_PUBLIC_` nesse segredo. O arquivo `.env.local` fica fora do Git

A consulta atual é direta e sem cache. A geração, persistência e leitura das
retrospectivas pelo banco serão implementadas nas próximas etapas
