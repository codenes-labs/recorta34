# Recorta34

Editor de foto 3x4 (e 4x6, 5x7) no navegador: a pessoa envia a foto, ajusta o recorte e baixa um PDF A4 em tamanho real para imprimir. Página única, sem login e sem backend de dados.

Leia `docs/principios.md` antes de qualquer tarefa. Estado atual em `docs/estado-atual.md`.

Specs em `docs/specs`. Sprints em `docs/sprints`. Arquitetura em `docs/arquitetura.md`.

Skills em `.claude/skills` (o mesmo conteúdo aparece em `.cursor/skills`, que é um link): escrever spec, revisar spec, implementar spec (teste antes do código e da refatoração), planejar sprint e testar privacidade local.

Não inventar regra. Não alterar o design sem pedido. Não commit nem push sem pedido. Dúvida: perguntar.

Cada mudança de comportamento, UI ou fluxo atualiza a spec correspondente em `docs/specs` no mesmo trabalho, além de `docs/estado-atual.md` e `docs/CHANGELOG.md`.

Comandos: `make help` lista tudo; `make ci` roda lint, testes com coverage e build (o mesmo do GitHub Actions). Push em `master` faz deploy automático no Cloudflare.

## Regras da aplicação

- Processamento da foto e geração do PDF ficam em helpers chamados pelo navegador; a imagem enviada nunca sai do aparelho (única exceção futura: retoque com IA da SPEC-08, só com consentimento explícito).
- react-easy-crop para o recorte com aspecto fixo e jsPDF em milímetros para exportar; bibliotecas consolidadas cuidam de gestos de toque e de dimensões físicas de impressão.
- Constantes de layout de impressão e helpers de recorte/exportação ficam em módulo seguro para o navegador, sem acesso a DOM em nível de módulo; isso mantém o SSR funcionando e as regras de layout testáveis.
- `src/routeTree.gen.ts` é gerado pelo TanStack Router: não editar à mão.
