---
name: implementar-spec
description: Use quando o usuário disser para implementar a SPEC-NN. Testes primeiro, código mínimo, refatoração.
---

# Implementar spec

1. Ler a spec e `docs/principios.md`.
2. Escrever os testes unitários que cobrem os critérios (Vitest, `src/**/*.test.ts`) e vê-los falhar.
3. Implementar o mínimo para passar.
4. Refatorar com os testes protegendo. Não refatorar antes dos testes.
5. Se mexer em upload, recorte, canvas ou PDF, seguir `testar-privacidade-local`.
6. Atualizar a spec, `docs/estado-atual.md` e `docs/CHANGELOG.md` no mesmo trabalho.
7. Não alterar o design visual sem pedido.
8. Não commitar nem fazer push sem pedido.
