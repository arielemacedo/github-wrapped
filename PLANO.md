# Plano — GitHub Wrapped

Status: aguardando revisão conjunta antes da implementação.

## Objetivo e acordos

Construir a retrospectiva pública do GitHub com Next.js 16, App Router,
TypeScript, Tailwind CSS e Supabase, sem backend separado, publicada na Vercel.
Fonte dos requisitos: `atividade-github-wrapped.md`, copiada do Classroom.

Trabalharemos uma etapa por vez: explicar, implementar, executar, verificar,
registrar o aprendizado e fazer um commit. Só avançaremos após a compreensão
da etapa. Os registros de aprendizado serão escritos junto com a estudante,
sem presumir que ela já compreendeu o conteúdo.

## Preparação (depois da revisão)

- Criar a base com create-next-app, conferir que a versão é Next.js 16,
  ler o AGENTS.md gerado e a documentação da versão instalada.
- Conferir e habilitar Cache Components explicitamente se necessário.
- Configurar lint, TypeScript e `.env.example`, sem segredos no Git.
- Criar o Supabase com a estudante e versionar `supabase/schema.sql` com
  wrapped, reactions, RLS, leitura pública e contador atômico de visualizações.
- Guardar GITHUB_TOKEN e SUPABASE_SECRET_KEY somente no servidor.
- Verificar a base local e registrar o commit de preparação.

## 1. Sistema de roteamento

- Criar `/`, `/ranking`, `/[usuario]`, `/[usuario]/[tela]` no grupo `(site)`.
- Criar compartilhar como página completa e como modal interceptado,
  usando slot paralelo `@modal`, fallback e fechamento ao navegar.
- Conferir navegação direta, refresh e abertura do modal por Link.
- Aprendizado: pendente.

## 2. Sistema de layouts

- Layout raiz com metadata e next/font.
- Layout persistente do player entre as cinco telas: números, linguagens,
  destaque, ritmo e resumo. Garantir que a barra não remonte ao trocar tela.
- Conferir persistência e hierarquia de layouts.
- Aprendizado: pendente.

## 3. Sistema de navegação

- Links entre telas, useRouter para avanço automático e teclado.
- Implementar progresso, voltar, avançar e parar no resumo.
- Verificar cliques, setas, temporizador e limpeza dos listeners.
- Aprendizado: pendente.

## 4. Loading e streaming

- loading.tsx nas telas da retrospectiva.
- Pelo menos dois Suspense independentes na Home ou Ranking.
- Verificar fallbacks e carregamento independente com atraso controlado.
- Aprendizado: pendente.

## 5. Tratamento de erros

- notFound e not-found.tsx para usuário inexistente e telas inválidas.
- error.tsx com Tentar de novo para falhas e limite da API.
- Conferir 404, falha de rede e respostas 403/429 sem expor segredos.
- Aprendizado: pendente.

## 6. Server Components

- Manter leituras e renderização de dados no servidor.
- Limitar componentes cliente ao player, reações e formulário, além do
  error.tsx que o Next.js exige como Client Component.
- Verificar fronteiras servidor/cliente e explicar essa exceção obrigatória.
- Aprendizado: pendente.

## 7. Busca de dados

- lib/github.ts, lib/supabase.ts e lib/metrics.ts exclusivamente no servidor.
- Buscar perfil, paginar repositórios e coletar até 300 eventos públicos.
- Calcular e salvar métricas uma vez: estrelas, top 5 linguagens, destaque,
  dia e horário com mais atividade; tratar usuários sem repositórios/eventos.
- Mostrar que ritmo cobre apenas os últimos 30 dias, até 300 eventos;
  não apresentar contagens atuais de perfil como atividade anual completa.
- Ler as telas do banco e verificar métricas com exemplos conhecidos.
- Aprendizado: pendente.

## 8. Sistema de cache

- use cache, cacheLife e cacheTag nas chamadas GitHub e no ranking.
- Tags por usuário e para ranking; cache público sem cookies ou headers.
- Garantir que Atualizar consulte dados novos e invalide dados dependentes.
- Verificar cache, atualização e mudanças de reações/visualizações no ranking.
- Aprendizado: pendente.

## 9. Server Actions

- gerarWrapped: validar usuário, buscar dados, calcular, salvar e redirecionar.
- reagir: validar fogo/palmas/uau, persistir com useActionState e pending.
- Atualizar: consultar GitHub novamente e regravar sem apagar reações/views.
- Chamar updateTag após as escritas nas actions.
- Verificar entradas inválidas, estado pendente, persistência e invalidação.
- Aprendizado: pendente.

## 10. API Routes

- GET /api/wrapped/[usuario]: JSON persistido e 404 quando ausente.
- POST /api/wrapped/[usuario]/view: incremento atômico e atualização do cache
  com mecanismo compatível com Route Handlers (updateTag é de actions).
- Integrar registro de visita ao player; verificar contagem e concorrência.
- Aprendizado: pendente.

## Conclusão e entregáveis

- Home com formulário e mais vistos; capa com avatar/nome/ano; cinco telas;
  resumo compartilhável, reações, atualização e ranking por views e reações.
- README com execução, variáveis e tabela requisito → arquivos reais.
- Executar lint, checagem de tipos, build e verificar fluxos completos.
- Publicar na Vercel com banco em nuvem e conferir URL pública.
- Preparar roteiro de avaliação crítica do Next.js; vídeo narrado pela
  estudante, publicado no YouTube; entregar três links no Classroom.
- Prazo do enunciado: 16/12/2026.

## Decisões revisadas com a estudante

- Player: avanço automático a cada 7 segundos por tela.
- Vídeo: duração máxima de 10 minutos, narrado pela estudante, com avaliação
  crítica do Next.js. Esses valores preenchem os campos [N] do enunciado
  conforme a decisão da estudante; não são valores informados pelo professor.

## Pontos para definir juntos

- Definir fuso de exibição do ritmo e informar isso na interface.
- Bônus são opcionais e ficam para depois dos requisitos obrigatórios.

## Registro de progresso

- Preparação documental: enunciado copiado, plano elaborado e Git iniciado.
- Revisão pela estudante: pendente.
- Implementação: não iniciada, conforme a sequência pedida pelo professor.
