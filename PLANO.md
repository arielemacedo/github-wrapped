# Plano — GitHub Wrapped

Status: desenvolvimento inicial

## Objetivo

Construir uma retrospectiva pública do GitHub com Next.js 16, App Router,
TypeScript, Tailwind CSS e Supabase, sem backend separado, publicada na Vercel

Requisitos completos em `atividade-github-wrapped.md`

## Preparação

- Criar a base com create-next-app, conferir que a versão é Next.js 16,
  ler o AGENTS.md gerado e a documentação da versão instalada.
- Conferir e habilitar Cache Components explicitamente se necessário.
- Configurar lint, TypeScript e `.env.example`, sem segredos no Git.
- Configurar o Supabase e versionar `supabase/schema.sql` com
  wrapped, reactions, RLS, leitura pública e contador atômico de visualizações.
- Guardar GITHUB_TOKEN e SUPABASE_SECRET_KEY somente no servidor.
- Verificar a base local e registrar o commit de preparação.

## 1. Sistema de roteamento

- Criar `/`, `/ranking`, `/[usuario]`, `/[usuario]/[tela]` no grupo `(site)`.
- Criar compartilhar como página completa e como modal interceptado,
  usando slot paralelo `@modal`, fallback e fechamento ao navegar.
- Conferir navegação direta, refresh e abertura do modal por Link.
- Implementado: rotas `/`, `/ranking`, `/[usuario]`, `/[usuario]/[tela]` e
  `/[usuario]/compartilhar`, organizadas no route group `(site)`
  O compartilhamento abre como modal por Link e como página completa no acesso
  direto ou ao atualizar. Ainda não há consulta ao GitHub
- Aprendizado: as pastas dentro de `app`, com um arquivo `page.tsx`,
  definem as rotas. Criei `/ranking` e usei `Link` para navegar entre ela
  e o início. As duas páginas compartilham o mesmo layout
- Aprendizado sobre route groups: eu não sabia como funcionavam as pastas
  entre parênteses. Aprendi que `(site)` organiza os arquivos sem aparecer
  na URL: `app/(site)/ranking/page.tsx` continua sendo `/ranking`
  Nos imports, os parênteses continuam no caminho real do arquivo, como
  `@/app/(site)/exemplo`. Sem parênteses, a pasta `site` também entra na URL:
  `app/site/ranking/page.tsx` vira `/site/ranking`. Para navegar até uma
  página, uso `Link` com a URL, sem precisar importar seu `page.tsx`
- Aprendizado sobre rotas dinâmicas: aprendi que `[usuario]` captura um
  trecho variável do endereço e entrega seu valor à página por `params`
  Ao acessar `/maria`, recebo `usuario = "maria"`. Diferente de
  `/retrospectiva?usuario=maria`, o nome está no próprio caminho, não depois
  do `?`. A mesma página atende nomes diferentes, sem criar uma pasta para
  cada pessoa
- Verificação da rota de usuário: lint e build passaram; `/arielemacedo`
  e `/octocat` responderam HTTP 200 com os respectivos nomes
- Aprendizado sobre usuário e tela: apliquei o mesmo conceito de rota dinâmica
  para receber `usuario` e `tela` juntos em `params`
- Aprendizado sobre rotas fixas e dinâmicas: combinei `[usuario]` com a pasta
  fixa `compartilhar`. A rota fixa tem prioridade sobre `[tela]`, então
  `/maria/compartilhar` abre a página de compartilhamento, não um capítulo
- Aprendizado sobre o modal: aprendi que `@modal` cria um espaço que o layout
  recebe e exibe junto de `children`. A rota `(.)compartilhar` faz o
  compartilhamento aparecer nesse espaço ao clicar no link, mantendo a capa
  por trás. Ao abrir o endereço diretamente ou atualizar a página, aparece
  a página completa
- Verificação do compartilhamento: lint e build passaram; abertura por Link,
  fechamento com Escape e acesso direto à página completa verificados

## 2. Sistema de layouts

- Layout raiz com metadata e next/font.
- Layout persistente do player entre as cinco telas: números, linguagens,
  destaque, ritmo e resumo. Garantir que a barra não remonte ao trocar tela.
- Conferir persistência e hierarquia de layouts.
- Implementado: layout raiz com cabeçalho, metadata e next/font; layout
  compartilhado dos capítulos em `(stories)`, acima de `[tela]`
- Aprendizado: o `page.tsx` define o conteúdo da página e o `layout.tsx`
  define a estrutura compartilhada. O `children` recebe e exibe a página
  na posição escolhida no layout
- Aprendizado sobre o layout dos capítulos: criei um layout para manter a
  navegação entre os capítulos, enquanto `children` recebe o capítulo acessado
  Coloquei essa estrutura em `(stories)` para aplicá-la só aos capítulos,
  sem incluir a capa e sem mudar os endereços
- Verificação: lint e build passaram; navegação compartilhada presente nos
  capítulos e ausente na capa e na página completa de compartilhamento
- Player integrado ao layout compartilhado; pausa preservada entre capítulos
  e barras de progresso verificadas no navegador

## 3. Sistema de navegação

- Links entre telas, useRouter para avanço automático e teclado.
- Implementar progresso, voltar, avançar e parar no resumo.
- Verificar cliques, setas, temporizador e limpeza dos listeners.
- Implementado: links de anterior e próximo nos cinco capítulos; o primeiro
  só avança e o resumo oferece o link de compartilhamento
- Aprendizado: usei o capítulo recebido em `params` para encontrar sua posição
  na sequência e criar os links de anterior e próximo, mantendo o mesmo usuário
- Verificação: lint e build passaram; destinos dos links conferidos nos cinco capítulos
- Implementado: avanço automático a cada 7 segundos, com pausa e continuação;
  reprodução para no resumo
- Aprendizado sobre avanço automático: usei `useRouter` para avançar ao próximo
  capítulo após 7 segundos. Adicionei pausa e continuação em um componente
  cliente, mantendo as páginas no servidor
- Verificação do temporizador: lint e build passaram; avanço, pausa,
  continuação e chegada ao resumo conferidos no navegador. A pausa permaneceu
  ativa ao trocar de capítulo
- Implementado: cinco trechos de progresso, com preenchimento do capítulo
  atual pelo mesmo temporizador do avanço automático
- Aprendizado sobre progresso: usei o tempo do avanço automático para preencher
  a barra do capítulo atual. Como ela fica no layout compartilhado, continua
  montada ao trocar de capítulo e acompanha a pausa do player
- Verificação do progresso: lint e build passaram; preenchimento, pausa,
  continuação e troca de capítulo conferidos no navegador
- Implementado: setas esquerda e direita para navegar entre capítulos,
  respeitando os limites e a pausa, sem atuar em campos de edição ou no modal
- Aprendizado sobre teclado: usei o evento `keydown` para identificar as setas
  e navegar com `useRouter`, respeitando os limites dos capítulos. O listener
  é removido antes de atualizar a função e ao sair do player, para não acumular
  funções escutando a mesma tecla e disparar várias navegações com um só aperto
- Verificação do teclado: lint e build passaram; setas, limites, pausa e
  bloqueio durante o modal conferidos no navegador. O relógio e o progresso
  reiniciam ao mudar de capítulo, inclusive ao voltar do resumo

## 4. Loading e streaming

- loading.tsx nas telas da retrospectiva.
- Pelo menos dois Suspense independentes na Home ou Ranking.
- Verificar fallbacks e carregamento independente com atraso controlado.
- Implementado: loading.tsx nos capítulos e dois Suspense independentes no
  Ranking, com mensagens de espera para Mais vistos e Mais reagidos
- Aprendizado: separei o ranking em dois Suspense para que cada lista tenha
  sua própria mensagem de carregamento, permitindo que uma apareça enquanto
  a outra ainda busca dados
- Verificação: lint e build passaram; as duas áreas aparecem em `/ranking`
- Pendente: integrar as consultas e verificar os fallbacks e o streaming com
  dados reais. As listas atuais são provisórias e não fazem consultas

## 5. Tratamento de erros

- notFound e not-found.tsx para usuário inexistente e telas inválidas.
- error.tsx com Tentar de novo para falhas e limite da API.
- Conferir 404, falha de rede e respostas 403/429 sem expor segredos.
- Implementado: validação dos capítulos pela lista em `lib/chapters.ts`,
  com `notFound()` e mensagem própria em `not-found.tsx`
- Aprendizado: validei o capítulo recebido no endereço e usei `notFound()`
  quando ele não está na lista. O arquivo `not-found.tsx` define a mensagem
  exibida nesse caso
- Verificação: lint e build passaram; capítulo inválido e retorno a um
  capítulo válido conferidos no navegador
- Implementado: error.tsx nos capítulos, com Tentar de novo e suspensão do
  avanço automático e das setas enquanto a falha estiver presente
- Aprendizado sobre recuperação: criei `error.tsx` para mostrar uma mensagem
  quando o capítulo falha ao carregar. O botão Tentar de novo usa `retry()`
  para repetir o carregamento, enquanto o player aguarda a recuperação
- Verificação: falha temporária e recuperação pelo botão testadas em uma
  sessão separada; código temporário removido e lint e build finais passaram
- Implementado: usuário inexistente no GitHub aciona notFound() na capa;
  error.tsx do usuário oferece Tentar de novo para falhas na consulta
- Verificação do perfil: dois perfis públicos e um nome inexistente conferidos
- Pendente: verificação específica de falhas de rede e limites reais do GitHub

## 6. Server Components

- Manter leituras e renderização de dados no servidor.
- Limitar componentes cliente ao player, reações e formulário, além do
  error.tsx que o Next.js exige como Client Component.
- Verificar fronteiras servidor/cliente e explicar essa exceção obrigatória.
- Implementado: a capa consulta o perfil em um Server Component; lib/github.ts
  usa `server-only` e o token opcional fica restrito ao servidor
- Aprendizado: busquei o perfil público do GitHub em uma função do servidor
  e usei o resultado na capa. A página recebe o usuário pela URL, espera a
  consulta com `await` e mostra os dados retornados

## 7. Busca de dados

- lib/github.ts, lib/supabase.ts e lib/metrics.ts exclusivamente no servidor.
- Buscar perfil, paginar repositórios e coletar até 300 eventos públicos.
- Calcular e salvar métricas uma vez: estrelas, top 5 linguagens, destaque,
  dia e horário com mais atividade; tratar usuários sem repositórios/eventos.
- Mostrar que ritmo cobre apenas os últimos 30 dias, até 300 eventos;
  não apresentar contagens atuais de perfil como atividade anual completa.
- Ler as telas do banco e verificar métricas com exemplos conhecidos.
- Implementado: perfil público real na capa, com nome, avatar e descrição;
  consulta direta e sem cache nesta etapa
- Aprendizado sobre token: `GITHUB_TOKEN` é uma credencial usada pelo aplicativo
  nas consultas à API e é diferente do login com GitHub. Os dados públicos
  funcionam sem token; um token pessoal normalmente amplia o limite de 60
  consultas por hora por IP para 5.000 por hora. Se configurado, fica em
  `.env.local`, fora do Git, e é lido somente no servidor
- Verificação: lint e build passaram; perfis reais e usuário inexistente testados
- Implementado: busca dos repositórios públicos no servidor, com paginação
  e seleção dos campos necessários para as métricas; ainda sem uso nas telas
- Aprendizado sobre paginação: busquei os repositórios em páginas de até 100
  resultados e reuni as respostas em uma lista. A consulta continua enquanto
  o GitHub informa que existe uma próxima página no cabeçalho `Link`
- Aprendizado sobre validação: usei uma expressão regular para conferir se
  `usuario` tem de 1 a 39 caracteres, contendo apenas letras, números e hífen
  O `.test(usuario)` verifica a regra e o `!` inverte o resultado; quando o
  formato não passa, `return null` encerra a função antes da consulta
  Essa validação básica não confirma se a conta existe no GitHub
- Verificação dos repositórios: lint e build passaram; consulta real retornou
  12 repositórios públicos. Dez cenários controlados cobriram paginação de
  205 resultados, término, lista vazia, nome inválido, 404 e falhas 403/429/500
- Implementado: `calculateRepositoryMetrics` em `lib/metrics.ts`, com quantidade
  de repositórios, soma de estrelas, top 5 linguagens e repositório destaque
  Repositórios sem linguagem continuam nos totais; empates usam ordem alfabética
- Aprendizado sobre métricas: separei a busca dos dados dos cálculos. A função
  de métricas recebe os repositórios já carregados e calcula os destaques sem
  fazer novas consultas ao GitHub
- Verificação das métricas: oito cenários controlados passaram, incluindo
  lista vazia, empates, limite de cinco linguagens e preservação dos dados
  recebidos. Lint e build passaram
- Implementado: eventos públicos em até três páginas de 100 resultados,
  guardando identificador, tipo e data/hora para o cálculo do ritmo
- Aprendizado sobre eventos: reaproveitei a paginação para buscar eventos
  públicos, limitando a consulta a três páginas e 300 resultados. Guardei as
  datas para calcular o ritmo depois, considerando a limitação dos últimos 30 dias
- Verificação dos eventos: lint e build passaram; consulta real retornou
  52 eventos públicos. Doze cenários controlados cobriram paginação, limite
  de 300, lista vazia, validação, 404 e falhas
- Implementado: `calculateActivityRhythm` calcula o dia e o período com mais
  eventos em Brasília, considerando até 300 registros dos últimos 30 dias
- Aprendizado sobre ritmo: converti as datas dos eventos para o fuso de Brasília
  antes de contar os dias e horários. Assim, calculei o dia da semana e o período
  com mais atividade entre os eventos disponíveis
- Verificação do ritmo: 18 cenários passaram, incluindo virada de dia no fuso,
  limites dos períodos, janela de 30 dias, empates, eventos repetidos e ausência
  de dados. Lint e build passaram
- Implementado: `supabase/schema.sql` executado no projeto Supabase da atividade,
  com as tabelas `wrapped` e `reactions`, leitura pública e função para incrementar
  visualizações
- Aprendizado sobre banco: entendi que cada linha representa um registro e as
  colunas guardam suas informações. A tabela `wrapped` guarda uma retrospectiva
  por usuário e ano, com as métricas em JSON, e `reactions` liga cada reação à
  retrospectiva pelo `wrapped_id`. O arquivo SQL é a receita para criar essa estrutura
- Verificação do script: execução no SQL Editor concluída com sucesso;
  conexão verificada com `getSupabase()` no servidor, consultando `wrapped` e
  `reactions` com sucesso, ambas com zero registros, sem inserir dados de teste
- Preparado: cliente Supabase exclusivo do servidor em `lib/supabase.ts`, com
  endereço e chave secreta em variáveis de ambiente; ainda sem uso nas telas
- Aprendizado sobre conexão: configurei a conexão com o Supabase usando variáveis
  de ambiente e consultei as tabelas pelo servidor
- Preparado: `saveWrapped` em `lib/wrapped.ts` salva por usuário e ano, preservando
  visualizações e vínculo com reações ao atualizar; ainda sem chamada pelas telas
- Preparado: `generateWrapped` reúne busca do perfil, repositórios e eventos,
  cálculo das métricas e gravação, sem salvar quando alguma consulta falha
- Aprendizado sobre geração: reuni as funções de busca, cálculo e gravação em um
  único fluxo, usando `Promise.all` para executar consultas independentes em paralelo
- Verificação da geração: lint e build passaram; cenários simulados cobriram listas
  vazias, seguidores, ano inválido, usuário ausente, coleta incompleta e falhas
  de API e banco; gravação real ainda pendente
- Revisão de estrutura: rotas em `app`, componentes em `components`, busca,
  cálculos e persistência separados em `lib`, e script em `supabase/schema.sql`
  Perfil inclui seguidores, necessários para a tela de números do enunciado
- Preparado: `getWrapped` consulta a retrospectiva salva por usuário e ano,
  retornando o registro ou `null` quando ausente; falhas no banco lançam erro
- Aprendizado sobre leitura: entendi que as telas leem do banco o resultado já
  calculado ao gerar a retrospectiva, evitando novas consultas ao GitHub a cada
  visita ou troca de capítulo. O botão Atualizar buscará e salvará novos dados
- Verificação da leitura: lint e build passaram; cenários simulados cobriram
  registro encontrado, ausência, filtros por usuário e ano, validação e falha do banco
- Pendente: integrar e verificar geração e leitura no Supabase real;
  as telas da retrospectiva ainda precisam passar a ler os dados salvos no banco

## 8. Sistema de cache

- Implementado: consultas GitHub e `getWrapped` com `use cache`,
  `cacheLife("minutes")` e tags `github-{usuario}` e `wrapped-{usuario}`
- A geração já invalida a tag da retrospectiva e `ranking` após salvar
- Aprendizado sobre cache: entendi que invalidar descarta a cópia temporária
  desatualizada, sem apagar os dados do banco. Depois de salvar, `updateTag`
  faz a próxima leitura buscar o resultado atualizado em vez de reutilizar o antigo
- Verificação: lint e build passaram; duas leituras HTTP da capa reutilizaram
  a consulta ao banco, conferida com instrumentação temporária depois removida
- Implementado: botão Atualizar invalida o cache GitHub antes da geração e o
  cache da retrospectiva e do ranking depois de salvar
- Aprendizado sobre atualização: implementei a atualização buscando dados novos
  no GitHub e renovando o cache depois de salvar, sem zerar as visualizações
- Verificação da atualização: fluxo real no navegador e banco, preservando id,
  views e created_at e renovando updated_at; cenários controlados verificaram
  entradas, ausência, falhas e ordem de invalidação
- Verificada a preservação de reações existentes ao atualizar a retrospectiva
- Implementado: consultas dos mais vistos e mais reagidos com tag `ranking`
  e `cacheLife("minutes")`; renovação após visualização verificada
- Aprendizado sobre ranking: montei o ranking com visualizações e reações salvas,
  usando consultas independentes e cache para cada lista
- use cache, cacheLife e cacheTag nas chamadas GitHub e no ranking.
- Tags por usuário e para ranking; cache público sem cookies ou headers.
- Garantir que Atualizar consulte dados novos e invalide dados dependentes.
- Verificar cache, atualização e mudanças de reações/visualizações no ranking.
- Aprendizado: pendente.

## 9. Server Actions

- Implementado: `reagir` valida usuário e tipo, salva a reação vinculada ao
  Wrapped e invalida as tags após sucesso; formulário do Resumo com
  `useActionState`, contagens salvas e estado pendente
- Aprendizado sobre reações: salvei as reações vinculadas à retrospectiva e
  atualizei as contagens usando uma Server Action e invalidação de cache
- Verificação das reações: três tipos, espera, totais e preservação ao atualizar
  conferidos no navegador; cenários controlados cobriram entradas, ausência,
  falhas, ordem das tags e contagem exata acima de mil; lint e build passaram
- Implementado: formulário da Home com `useActionState` e estado pendente;
  `gerarWrapped` valida o nome, gera e salva 2026, chama `updateTag` e redireciona
- Aprendizado sobre formulário: liguei o formulário a uma Server Action para
  validar, gerar e salvar a retrospectiva no servidor, mostrando o estado de
  espera com `useActionState`
- Verificação: lint e build passaram; nome inválido, espera e geração real
  testados no navegador, com registro conferido no Supabase; cenários simulados
  cobriram erros e ordem de invalidação e redirecionamento
- Implementado: capa lê perfil e ano salvos com `getWrapped`, com link Começar
  e mensagem para retrospectiva ausente; capa e ausência verificadas no navegador
- Aprendizado sobre capa: aprendi a exibir na capa os dados salvos no banco,
  evitando uma nova consulta ao GitHub
- Implementado: ano da edição centralizado em `WRAPPED_YEAR`, em `lib/config.ts`,
  usado na Home, na geração e na consulta da capa
- Pendente: ligar demais capítulos à leitura salva; aplicar as tags nas consultas
  durante a etapa de cache; implementar reações e atualização
- Implementado: capítulo Números consulta a edição configurada e exibe
  repositórios, seguidores e estrelas salvos; demais capítulos ainda provisórios
  O player aguarda em conteúdo não encontrado, usando o bloqueio de erro existente
- Aprendizado sobre números: aprendi a usar as métricas salvas no banco para
  preencher o capítulo Números
- Implementado: capítulo Linguagens exibe o ranking salvo, com quantidade de
  repositórios por linguagem principal e mensagem para lista vazia
- Aprendizado sobre linguagens: usei `.map()` para exibir o ranking de linguagens
  salvo no banco e tratei o caso de lista vazia
- Implementado: capítulo Destaque lê o repositório salvo, mostrando nome,
  descrição, estrelas e link, com mensagens quando não há repositório ou descrição
- Aprendizado sobre destaque: exibi o repositório destaque salvo no banco e usei
  mensagens alternativas quando não há descrição ou repositório
- Implementado: capítulo Ritmo exibe dia, período, faixa de horário e contagens
  salvos, com fuso de Brasília, limites da API e mensagem sem eventos
- Implementado: capítulo Resumo reúne perfil, totais, linguagem principal,
  repositório destaque e ritmo em `components/wrapped-summary.tsx`
  Os cinco capítulos agora consultam a retrospectiva salva no banco
- Aprendizado sobre ritmo e resumo: exibi o ritmo com o fuso e os limites dos
  dados e reuni os destaques salvos em um componente de resumo reutilizável
- Verificação do Resumo: dados reais conferidos no navegador; cenários
  controlados cobriram destaques, valores zero e ausência de dados opcionais
  Lint e build passaram
- Implementado: página e modal de compartilhamento reutilizam `WrappedSummary`
  com dados salvos; `ShareLinkForm` oferece o link da capa e botão Copiar link
- Aprendizado sobre compartilhamento: reutilizei o resumo na página e no modal
  de compartilhamento e preparei a cópia do link pelo navegador
- Verificação: modal, fechamento, página completa e confirmação da cópia
  conferidos no navegador; cenários controlados cobriram URL, cópia e alternativa
  manual quando bloqueada; lint e build passaram
- Verificação da tela Ritmo: dados reais conferidos no navegador e cenários
  controlados com e sem eventos, singular/plural, fuso, limites e ausência
  de retrospectiva; lint e build passaram
- Verificação do destaque: dados reais conferidos no navegador; cenários
  controlados cobriram ausência, descrição, zero estrelas, singular e link
  Lint e build passaram
- Verificação das linguagens: lista real conferida no navegador; cenários
  controlados cobriram lista vazia, singular/plural e retrospectiva ausente
  Lint e build passaram
- gerarWrapped: validar usuário, buscar dados, calcular, salvar e redirecionar.
- reagir: validar fogo/palmas/uau, persistir com useActionState e pending.
- Atualizar: consultar GitHub novamente e regravar sem apagar reações/views.
- Chamar updateTag após as escritas nas actions.
- Verificar entradas inválidas, estado pendente, persistência e invalidação.
- Aprendizado: pendente.

## 10. API Routes

- Aprendizado: criei uma rota GET para consultar a retrospectiva e uma POST
  para registrar visualizações com incremento direto no banco. O contador guarda
  a quantidade de aberturas do player para ordenar os Wrappeds mais vistos,
  sem identificar quem acessou
- Implementado: GET devolve retrospectiva salva ou 404; POST chama o incremento
  atômico do banco e invalida tags com `revalidateTag` e `{ expire: 0 }`
- Integrado: `ViewTracker` no layout do player registra uma abertura sem repetir
  a contagem ao trocar de capítulo; recarregar a página conta uma nova visita
- Verificação: dados reais, 404 e 405; cinco POSTs simultâneos preservaram os
  cinco incrementos; abertura e navegação verificadas no navegador; falhas e
  ordem de invalidação verificadas em cenários controlados; lint e build passaram
- GET /api/wrapped/[usuario]: JSON persistido e 404 quando ausente.
- POST /api/wrapped/[usuario]/view: incremento atômico e atualização do cache
  com mecanismo compatível com Route Handlers (updateTag é de actions).
- Integrar registro de visita ao player; verificar contagem e concorrência.
- Aprendizado: pendente.

## Bônus escolhido — autenticação com GitHub

- Implementado: login e logout pelo Supabase Auth, callback de autenticação,
  proteção com `proxy.ts` e área Meus Wrappeds com associações privadas por conta
- Aprendizado: implementei o login com GitHub pelo Supabase Auth, protegi a área
  Meus Wrappeds e associei as retrospectivas geradas à conta autenticada
- Verificação: lint e build passaram; redirecionamento sem sessão e callback
  sem código verificados; criação do cliente de sessão aguarda a requisição
  com `connection()` para evitar operações instáveis durante a pré-renderização
- Implementar após os requisitos obrigatórios: login com GitHub pelo
  Supabase Auth, área “Meus Wrappeds” e `proxy.ts` protegendo essa área.
- Associar os Wrappeds à pessoa autenticada para listar os seus registros,
  mantendo públicas as retrospectivas compartilhadas.
- Verificar login, logout, retorno da autenticação e acesso à área protegida.
- Os demais bônus (avatares otimizados e comparação de usuários) ficam fora
  do escopo por enquanto.
- Aprendizado: pendente.

## Conclusão e entregáveis

- Home com formulário e mais vistos; capa com avatar/nome/ano; cinco telas;
  resumo compartilhável, reações, atualização e ranking por views e reações.
- README com execução, variáveis e tabela requisito → arquivos reais.
- Executar lint, checagem de tipos, build e verificar fluxos completos.
- Publicar na Vercel com banco em nuvem e conferir URL pública.
- Preparar vídeo narrado com avaliação crítica do Next.js, publicar no
  YouTube e entregar os três links no Classroom.
- Prazo do enunciado: 16/12/2026.

## Configurações do projeto

- Player: 7 segundos por tela
- Edição da retrospectiva: `WRAPPED_YEAR` em `lib/config.ts` (2026)
- Vídeo: até 10 minutos
- Ritmo: fuso de Brasília (`America/Sao_Paulo`), informado na interface
- Bônus: login GitHub via Supabase Auth, área Meus Wrappeds e proteção com `proxy.ts`

## Progresso

- Aprendizado sobre estilização: usei variáveis CSS para manter as cores
  consistentes, agrupei informações relacionadas e adaptei os layouts para
  computador e celular. Reutilizei estilos nos botões, cartões e navegação
- Revisada a apresentação interna: títulos sem repetição, etapas identificadas,
  resultados em primeiro plano e resumo compacto, com limites do ritmo visíveis
  Páginas internas conferidas em 375px, sem rolagem horizontal; lint e build passaram
- Estilizadas Home e cabeçalho com roxo escuro, variáveis CSS, fonte Geist,
  navegação e formulário com foco visível; disposição responsiva verificada
  em 375px e 1280px, com validação preservada; lint e build passaram
- Estilizadas capa, cinco capítulos, ranking, reações, compartilhamento e estados
  de carregamento e erro, mantendo o roxo configurado e a composição visual comum
  Player com barras clicáveis, passo atual, pausa e links de navegação
- Revisão visual: páginas internas em 375px sem rolagem horizontal; resumo,
  ranking e modal em computador; pausa preservada e navegação pelas barras
  verificadas; lint e build passaram
- Home com formulário e lista real dos mais vistos, reutilizando consulta e
  componente do ranking, com Suspense e mensagem para falha de consulta
- Aprendizado sobre Home: reutilizei a consulta e o componente do ranking para
  mostrar os mais vistos na Home
- Base Next.js 16.5.1 com TypeScript, Tailwind CSS e App Router
- Página inicial e layout compartilhado implementados
- Ranking com mais vistos e mais reagidos reais, cache e duas listas independentes
- Lint e build verificados; servidor local na porta 3001
- Consultas ao GitHub e cálculos implementados; conexão ao Supabase verificada
- Gravação das retrospectivas preparada; integração com as telas ainda pendente
