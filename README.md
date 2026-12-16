# GitHub Wrapped

Atividade I — Programação para Internet II, IFPI

Retrospectiva da atividade pública do GitHub com Next.js 16 e Supabase

- [Plano e aprendizados](PLANO.md)
- [Enunciado](atividade-github-wrapped.md)

## Visual da Home

Paleta roxo escuro definida em variáveis de `app/globals.css`, com fundo,
texto secundário e destaque lilás. A fonte Geist configurada no
layout é aplicada ao corpo da página
O cabeçalho compartilhado tem links para Início e Ranking, além de um atalho
de teclado para pular ao conteúdo. A Home tem título e formulário à esquerda,
cartão ilustrativo lilás à direita, faixa de capítulos e lista real dos mais vistos
Usa duas colunas em telas largas e uma coluna até 640px, com rodapé compartilhado
Foco visível, mensagem de validação e ausência de rolagem horizontal em 375px
verificados no navegador, junto da disposição em 1280px. Lint e build passaram
O fundo, a fonte, o cabeçalho e o rodapé são globais. Capa, capítulos, ranking,
reações, compartilhamento, carregamento e erros usam a mesma linguagem visual,
com títulos destacados, superfícies escuras e botões roxos (`#7035a3`)
O player tem barra por capítulo com link, indicação do passo atual e controles
de pausa; barras nativas mantêm nomes acessíveis e cor definida por CSS
Capa, cinco capítulos, ranking e compartilhamento conferidos em 375px sem
rolagem horizontal; resumo e modal também revisados em computador
Navegação pelas barras, pausa preservada e fechamento do modal verificados

A apresentação interna usa superfícies neutras, títulos sem repetição e nomes
visíveis nas etapas do player. Os números recebem destaque, linguagens têm
barras proporcionais à contagem e o resumo reúne três totais e os destaques
Os limites do ritmo permanecem visíveis no capítulo e no resumo
Resumo e compartilhamento usam o mesmo card compacto com perfil, edição e dados

## Executar localmente

```powershell
npm install
npm run dev -- --port 3001
```

Abra http://localhost:3001

Verificações: `npm run lint` e `npm run build`

## Requisitos do Next.js → Arquivos

| # | Requisito | Arquivos |
| --- | --- | --- |
| 1 | Sistema de Roteamento | `app/(site)/page.tsx`, `app/(site)/ranking/page.tsx`, `app/(site)/[usuario]/page.tsx`, `app/(site)/[usuario]/(stories)/[tela]/page.tsx`, `app/(site)/[usuario]/compartilhar/page.tsx`, `app/(site)/[usuario]/@modal/(.)compartilhar/page.tsx` |
| 2 | Sistema de Layouts | `app/layout.tsx`, `app/(site)/[usuario]/layout.tsx`, `app/(site)/[usuario]/(stories)/layout.tsx` |
| 3 | Sistema de Navegação | `components/player/auto-advance.tsx` (`useRouter`, teclado), `app/(site)/[usuario]/(stories)/layout.tsx` (`<Link>`) |
| 4 | Loading e Streaming | `app/(site)/[usuario]/loading.tsx`, `app/(site)/[usuario]/(stories)/[tela]/loading.tsx`, `app/(site)/ranking/page.tsx` (`<Suspense>`), `app/(site)/page.tsx` (`<Suspense>`) |
| 5 | Tratamento de Erros | `app/(site)/[usuario]/not-found.tsx`, `app/(site)/[usuario]/(stories)/[tela]/not-found.tsx`, `app/(site)/[usuario]/error.tsx`, `app/(site)/[usuario]/(stories)/[tela]/error.tsx`, `app/(site)/ranking/error.tsx` |
| 6 | Server Components | `app/(site)/page.tsx`, `app/(site)/ranking/page.tsx`, `app/(site)/[usuario]/page.tsx`, `app/(site)/[usuario]/(stories)/[tela]/page.tsx` |
| 7 | Busca de Dados | `lib/github.ts`, `lib/metrics.ts`, `lib/supabase.ts`, `lib/wrapped.ts`, `lib/ranking.ts` |
| 8 | Sistema de Cache | `lib/github.ts`, `lib/wrapped.ts`, `lib/ranking.ts` (`'use cache'`, `cacheLife`, `cacheTag`) |
| 9 | Server Actions | `lib/actions.ts` (`gerarWrapped`, `reagir`, `atualizarWrapped`, `updateTag`) |
| 10 | API Routes | `app/api/wrapped/[usuario]/route.ts` (`GET`), `app/api/wrapped/[usuario]/view/route.ts` (`POST`) |
| Bônus | Login com GitHub | `proxy.ts`, `app/(site)/entrar/page.tsx`, `app/auth/callback/route.ts`, `app/(site)/meus-wrappeds/page.tsx`, `lib/auth.ts`, `lib/auth-actions.ts` |

## Estrutura

- `app/layout.tsx`: estrutura compartilhada e cabeçalho
- `app/(site)/page.tsx`: página inicial, em `/`
- `app/(site)/ranking/page.tsx`: ranking em `/ranking`, com duas consultas reais
  e dois Suspense independentes para as listas
- `app/(site)/[usuario]/page.tsx`: capa com perfil e ano da retrospectiva salva,
  consultada no Supabase pelo servidor
- `lib/github.ts`: consulta ao perfil, aos repositórios e aos eventos públicos; módulo restrito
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
- `lib/metrics.ts`: calcula quantidade de repositórios, total de estrelas,
  top 5 linguagens, repositório destaque e ritmo da atividade pública
- `(site)`: grupo que organiza as páginas sem aparecer no endereço
- `app/globals.css`: estilos globais e Tailwind CSS
- `public/`: arquivos estáticos
- `next.config.ts`: configurações do Next.js
- `AGENTS.md`: orientações para desenvolvimento na versão instalada

## Estado atual

Capa e cinco capítulos leem dados salvos; ranking usa visualizações e reações reais
Formulário da Home gera e salva a retrospectiva de 2026 antes de abrir a capa
A capa e os capítulos exibem o perfil e as métricas persistidos no Supabase

A função `getGitHubRepositories` é chamada durante a geração, antes do cálculo
e da persistência das métricas. Retorna uma lista vazia para perfis sem
repositórios e `null` para usuário não encontrado ou nome inválido; falhas em
qualquer página interrompem a consulta, sem devolver uma lista parcial

`getGitHubPublicEvents` busca somente eventos públicos em até três páginas de
100 resultados, parando antes se não houver próxima página. Retém identificador,
tipo e data/hora para o cálculo do ritmo
A linha do tempo da API cobre os últimos 30 dias e até 300 eventos, não o ano
inteiro. Lista vazia significa ausência de eventos disponíveis; usuário não
encontrado ou nome inválido retorna `null`, e falhas interrompem a consulta

`calculateActivityRhythm` calcula o dia e o período com mais eventos no fuso
`America/Sao_Paulo`, usando até 300 registros dos últimos 30 dias. Os períodos
são madrugada (00h–05h59), manhã (06h–11h59), tarde (12h–17h59) e noite
(18h–23h59). Datas inválidas, futuras, antigas e identificadores repetidos
são ignorados. Sem dados válidos, os destaques são `null`
Empates seguem a ordem de segunda a domingo e de madrugada a noite
O resultado representa eventos públicos disponíveis, sem medir horas trabalhadas,
produtividade ou atividade anual completa; é exibido no capítulo Ritmo e no resumo

`calculateRepositoryMetrics` recebe a lista completa e não faz novas consultas
A linguagem considerada é a principal de cada repositório; repositórios sem
linguagem entram no total e nas estrelas, mas não no ranking de linguagens
Empates usam ordem alfabética. Sem repositórios, os totais são zero, o ranking
é vazio e o destaque é `null`. Esses números retratam os repositórios atuais,
sem filtrar o ano de criação ou representar apenas a atividade anual

## Configuração da API

A consulta ao perfil funciona sem token. Opcionalmente, configure `GITHUB_TOKEN`
em `.env.local`, usando `.env.example` como referência; nunca use o prefixo
`NEXT_PUBLIC_` nesse segredo. O arquivo `.env.local` fica fora do Git

As consultas ao GitHub e a leitura das retrospectivas usam cache por usuário
A geração salva o resultado no Supabase, de onde capa e capítulos leem os dados

As responsabilidades dos arquivos em `lib/` são separadas:

- `github.ts`: busca os dados públicos, incluindo seguidores no perfil
- `metrics.ts`: calcula os destaques a partir dos dados recebidos
- `supabase.ts`: cria o cliente do banco no servidor
- `wrapped.ts`: guarda as operações de persistência das retrospectivas

A Home mostra os mais vistos com a mesma consulta `getMostViewed` e o componente
`RankingList` do ranking, dentro de Suspense. O formulário permanece disponível
durante a consulta; falhas na lista exibem mensagem sem substituir o formulário
O link para o ranking completo continua disponível e o último atalho de exemplo
foi removido. Dados reais, links e formulário conferidos no navegador

As funções públicas de consulta em `github.ts` e `getWrapped` usam `use cache`,
`cacheLife("minutes")` e `cacheTag`. GitHub usa `github-{usuario}` e a leitura
do banco usa `wrapped-{usuario}`, ambas com usuário em minúsculas nas tags
O perfil `minutes` revalida no servidor após um minuto e expira após uma hora;
revalidação pode servir dados anteriores enquanto busca novos em segundo plano
O `no-store` do fetch interno evita outra camada de cache HTTP: o resultado da
função, incluindo paginação completa, é o que o Next reutiliza
Após salvar, a action invalida `wrapped-{usuario}` e `ranking` antes de redirecionar
Não há cache em funções de gravação. As consultas do ranking usam cache com tag `ranking`
Verificação local com instrumentação temporária: duas requisições HTTP 200 à
capa executaram uma única consulta ao banco; mensagens reproduzidas pelo cache
foram distinguidas da execução real. Instrumentação removida após o teste

O botão Atualizar na capa usa `components/update-wrapped-form.tsx` e a action
`atualizarWrapped` em `lib/actions.ts`, com validação, estado pendente e mensagens
A action exige uma retrospectiva salva, invalida a tag GitHub antes de gerar e
salvar os dados novos e invalida as tags da retrospectiva e do ranking após salvar
Usa o mesmo upsert, preservando id, views, created_at e os vínculos com reações
Falhas não removem os dados salvos e permitem tentar novamente
Atualização real conferida no navegador e no banco, com id, views e created_at
preservados e updated_at renovado. Reações existentes também foram preservadas
em atualização real. Cenários controlados cobriram
validação, ausência, falhas e ordem das tags; lint e build passaram

O grupo `(stories)` mantém o layout do player acima de `[tela]`, compartilhando
o player entre capítulos sem acrescentar um segmento ao endereço

## Estrutura do banco

`supabase/schema.sql` prepara a estrutura inicial em um projeto Supabase novo
O script foi executado no projeto Supabase da atividade

- `wrapped`: uma retrospectiva por usuário e ano, com métricas em `data` (JSON),
  contador de visualizações e datas de criação e atualização
- `reactions`: reações fogo, palmas e uau, vinculadas a uma retrospectiva
- `increment_views`: soma uma visualização diretamente no banco, preservando
  incrementos simultâneos

As tabelas permitem leitura pública com RLS; as escritas e o incremento ficam
restritos ao papel `service_role`, que será usado somente no servidor
O campo `updated_at` deverá ser atualizado pela aplicação ao regravar os dados
O provedor GitHub precisa ser habilitado no painel do Supabase Auth

## Conexão com o Supabase

`lib/supabase.ts` prepara um cliente exclusivo do servidor com
`@supabase/supabase-js`, usado pelas consultas e gravações das retrospectivas

Após criar o projeto no Supabase, preencher em `.env.local`:

- `SUPABASE_URL`: endereço do projeto
- `SUPABASE_SECRET_KEY`: chave secreta do projeto, usada somente no servidor
- `SUPABASE_PUBLISHABLE_KEY`: chave pública usada pelo cliente de autenticação
- `SITE_URL`: endereço da aplicação, como `http://localhost:3001` em desenvolvimento ou a URL pública da Vercel

Usar `.env.example` como referência, sem substituir valores existentes de outras
variáveis. Nunca adicionar `NEXT_PUBLIC_` à chave secreta
O cliente de dados é separado do cliente de sessão em `lib/auth.ts`, que usa
`@supabase/ssr`. O login com GitHub permite listar retrospectivas associadas à
conta em Meus Wrappeds, com acesso protegido por `proxy.ts` e RLS
Para um banco existente, execute também `supabase/migrations/20261216_user_wrappeds.sql`
No Supabase Auth, habilite GitHub com as credenciais do OAuth App e permita
o endereço `SITE_URL/auth/callback` nas URLs de redirecionamento
No OAuth App do GitHub, use o callback fornecido pelo Supabase, no formato
`https://SEU-PROJETO.supabase.co/auth/v1/callback`
Geração real pelo formulário verificada com a retrospectiva de `arielemacedo`

`lib/wrapped.ts` prepara `saveWrapped`, que recebe o ano e um objeto com perfil,
métricas dos repositórios e ritmo. Usa o login em minúsculas e salva por
`username,year`: cria uma retrospectiva ou atualiza os dados da existente,
sem enviar `id`, `views` ou `created_at` na atualização e sem alterar reações
Essa função é usada por `generateWrapped`, chamado pela action do formulário
Verificações controladas com respostas simuladas cobriram criação e atualização,
normalização do login, preservação dos campos existentes, entradas inválidas e
falha de gravação. Nenhuma retrospectiva foi gravada no banco real nesta etapa

`generateWrapped(usuario, year)` busca primeiro o perfil e, quando ele existe,
busca repositórios e eventos em paralelo com `Promise.all`. Calcula as métricas
e só então chama `saveWrapped`. Retorna usuário normalizado, ano e dados salvos
Usuário inválido ou não encontrado retorna `null`; ano inválido e falhas das
consultas ou da gravação lançam erro, sem salvar uma retrospectiva parcial
O ano identifica a edição; os repositórios retratam o estado atual e o ritmo
continua restrito aos últimos 30 dias, independentemente do ano informado
Verificações simuladas cobriram geração com listas vazias, seguidores, ano
inválido, usuário ausente, coleta incompleta e falhas de API e banco

`getWrapped(usuario, year)` consulta a retrospectiva salva por usuário em
minúsculas e ano, sem buscar dados no GitHub nem recalcular métricas
Retorna o registro com seus dados, contador e datas, ou `null` se estiver ausente
Nome inválido retorna `null`; ano inválido ou falha no banco lança erro
Usa `maybeSingle`, pois a combinação de usuário e ano é única no banco
Ainda não é chamada pelas telas. Lint, build e cenários simulados de registro
encontrado, ausência, filtros, validação e falha de consulta passaram

## Formulário de geração

- `components/generate-wrapped-form.tsx`: formulário com `useActionState`,
  mensagens e botão desativado durante a geração
- `lib/actions.ts`: Server Action `gerarWrapped`, valida o usuário no servidor,
  gera e salva a edição de 2026 e redireciona para a capa após o sucesso
- A action chama `updateTag` para `wrapped-{usuario}` e `ranking` após salvar;
  as consultas com essas tags serão implementadas na etapa de cache
- Falhas de geração retornam uma mensagem segura e permitem tentar novamente

Verificados no navegador: nome inválido, estado pendente e geração real com
redirecionamento; registro conferido no Supabase com perfil, métricas e ritmo
Cenários simulados cobriram validação, ausência de usuário, falha de geração,
remoção de espaços e invalidação antes do redirecionamento. Lint e build passaram
A capa usa `getWrapped(usuario, WRAPPED_YEAR)` e exibe os dados salvos, sem consultar o
GitHub novamente. Se não houver retrospectiva salva, orienta a gerá-la na Home
Falhas na leitura usam o `error.tsx` com Tentar de novo
Verificados no navegador: capa de retrospectiva salva e mensagem para ausência
O capítulo Números lê repositórios públicos, seguidores e estrelas salvos no banco,
com formatação `pt-BR` e aviso de que são dados no momento da geração
O capítulo Linguagens exibe `topLanguages` salvo, em lista ordenada, com quantidade
de repositórios por linguagem principal e mensagem quando a lista está vazia
Não mede linhas de código ou tempo de uso
O capítulo Destaque lê `featuredRepository` salvo e exibe nome, descrição,
estrelas e link para o GitHub, com mensagens para ausência de repositório ou
descrição. O capítulo Ritmo exibe dia e período com mais eventos, suas contagens,
total analisado, fuso de Brasília e aviso dos últimos 30 dias e até 300 eventos
Dia e período são destaques independentes; há mensagem quando não existem eventos
Ritmo verificado no navegador e em cenários controlados com e sem dados,
faixa de horário, singular/plural, fuso, limites e retrospectiva ausente
Lint e build passaram
O Resumo usa `components/wrapped-summary.tsx` para reunir perfil, totais,
linguagem principal, repositório destaque e ritmo a partir dos dados salvos
Todos os cinco capítulos consultam a retrospectiva no banco; o componente do
resumo é reutilizado na página e no modal de compartilhamento
Resumo real conferido no navegador; cenários controlados cobriram destaques,
valores zero e ausência de nome, linguagem, repositório e eventos

## Compartilhamento

`components/share-content.tsx` consulta a retrospectiva salva e reutiliza
`WrappedSummary` na página completa e no modal, com identificador próprio
para o título do card não se repetir no resumo que permanece atrás do modal
`components/share-link-form.tsx` monta o link da capa com a origem atual do site
e usa a área de transferência do navegador, com mensagem de confirmação ou
seleção do campo para cópia manual quando a operação falha
Em desenvolvimento, o link usa localhost; após o deploy, usará o domínio publicado
Não gera arquivo de imagem nem envia mensagens para outras pessoas
Verificados no navegador: modal, fechamento, página completa e confirmação da
chamada de cópia. Cenários controlados cobriram URL, cópia e bloqueio da área de
transferência; lint e build passaram

## Reações

O Resumo inclui `WrappedReactions`, que consulta as contagens no servidor em
`lib/reactions.ts` e passa os totais ao formulário `ReactionForm`
Cada botão envia `kind` (fogo, palmas ou uau) para a action `reagir`, que valida
a entrada, encontra o Wrapped e insere a reação vinculada ao seu id
Após salvar, invalida `wrapped-{usuario}` e `ranking`; `useActionState` exibe
mensagens e bloqueia os botões enquanto aguarda a gravação
As contagens usam consultas exatas por tipo, sem carregar uma lista limitada
de registros, e têm cache com a mesma tag da retrospectiva
Cada envio cria uma reação, sem limite por visitante nesta etapa

Verificados no navegador: três tipos, estado pendente, atualização dos totais,
persistência após reabrir o resumo e preservação ao atualizar a retrospectiva
Uma reação de cada tipo foi mantida na retrospectiva de `arielemacedo` durante
a verificação. Cenários controlados cobriram validação, ausência, falhas,
ordem das tags e contagem acima de mil. Lint e build passaram

## API e visualizações

- `app/api/wrapped/[usuario]/route.ts`: GET devolve o registro da edição
  configurada, com JSON salvo, views e datas; retorna 404 se ausente
- `app/api/wrapped/[usuario]/view/route.ts`: POST registra uma visualização
  pela função SQL `increment_views`, sem ler e regravar um contador no JavaScript
- `lib/wrapped.ts`: `incrementWrappedViews` chama a função do banco pelo servidor
- `components/player/view-tracker.tsx`: envia o POST uma vez por montagem do
  player e usuário, sem repetir a cada capítulo ou na repetição do efeito pelo
  Strict Mode; recarregar a página inicia uma nova visita

O POST invalida `wrapped-{usuario}` e `ranking` com `revalidateTag` e `expire: 0`
Route Handlers usam esse mecanismo porque `updateTag` é exclusivo de actions
O GET usa o cache da função `getWrapped`, mas sua resposta HTTP não é armazenada
Falhas devolvem mensagens seguras com status 500; falha na contagem não bloqueia
o player. A contagem representa aberturas, sem identificar visitantes únicos

## Ranking

`lib/ranking.ts` consulta os dez mais vistos e os dez mais reagidos da edição
configurada. Ambas as funções usam `use cache`, `cacheLife("minutes")` e tag
`ranking`, invalidada após geração, atualização, reação e registro de visualização
Mais vistos são ordenados no banco por views decrescente e usuário crescente
Mais reagidos consultam `reactions(count)` por retrospectiva, em páginas de 100,
sem carregar cada reação, ordenam os totais e retornam os dez primeiros
Empates seguem o nome do usuário; retrospectivas com zero também podem aparecer
Para um volume muito maior de retrospectivas, a ordenação por reações pode ser
movida para uma consulta agregada SQL no banco

`components/ranking-list.tsx` exibe links e contagens ou mensagem para lista vazia
A página usa um componente assíncrono e Suspense separado por lista, permitindo
que cada consulta seja resolvida independentemente; resultados em cache podem
estar prontos sem mostrar o carregamento. `ranking/error.tsx` oferece nova tentativa
Verificados os dados reais e a renovação após uma visualização; cenários
controlados cobriram paginação, top 10, empates, zero, contagem acima de mil,
vazio e falhas sem lista parcial. Lint e build passaram

Verificados: GET com dados reais, 404, método incompatível 405 e cinco POSTs
simultâneos preservando os cinco incrementos. Abertura no navegador somou uma
visita e a troca de capítulo não somou outra. Cenários controlados cobriram
falhas de leitura e escrita e invalidação após sucesso. Lint e build passaram
Verificado o destaque real no navegador; cenários controlados cobriram ausência,
descrição, zero estrelas, singular e link externo. Lint e build passaram
Linguagens verificadas no navegador; cenários controlados cobriram lista vazia,
singular/plural e retrospectiva ausente. Lint e build passaram
Verificados no navegador: números de uma retrospectiva salva e conteúdo ausente
O player aguarda quando a tela de conteúdo não encontrado está aberta

O ano da edição fica em `WRAPPED_YEAR`, em `lib/config.ts`, compartilhado pela
Home, pela action de geração e pela consulta da capa. A capa exibe o ano do
registro retornado pelo banco. A constante identifica a edição, sem filtrar
os dados do GitHub para representar exclusivamente atividade daquele ano
