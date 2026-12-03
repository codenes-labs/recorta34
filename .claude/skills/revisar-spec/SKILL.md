---
name: revisar-spec
description: Use quando o usuário pedir para revisar ou fechar uma spec. Devolve o que passou, o que falhou e o que corrigir.
---

# Revisar spec

Checklist:

- Critérios de aceite da spec atendidos
- `npm test` passando (ou `make test`)
- `npm run lint` e `npm run build` passando (ou `make ci`)
- Se mexeu em foto ou PDF: checklist de `testar-privacidade-local`
- Spec, `docs/estado-atual.md` e `docs/CHANGELOG.md` atualizados

Não marcar a spec como concluída se algum item falhar.
