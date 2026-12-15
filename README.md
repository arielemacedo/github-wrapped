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
- `app/(site)/ranking/page.tsx`: página de ranking, em `/ranking`
- `(site)`: grupo que organiza as páginas sem aparecer no endereço
- `app/globals.css`: estilos globais e Tailwind CSS
- `public/`: arquivos estáticos
- `next.config.ts`: configurações do Next.js
- `AGENTS.md`: orientações para desenvolvimento na versão instalada

## Estado atual

Páginas básicas para estudo, sem dados reais ou integração com o banco
