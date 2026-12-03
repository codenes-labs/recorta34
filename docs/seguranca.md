# Segurança

Auditoria feita em 2026-12-03 sobre o código, as dependências, o CI e os containers.

## Superfície

Página única sem login, sem banco e sem API própria. A foto é processada no navegador (canvas, MediaPipe local, jsPDF) e nunca é enviada. O Worker só serve a página (SSR) e os arquivos estáticos.

## Achados e correções

| #   | Achado                                                                                                               | Risco | Situação                                                                      |
| --- | -------------------------------------------------------------------------------------------------------------------- | ----- | ----------------------------------------------------------------------------- |
| 1   | Sem cabeçalhos de segurança nas respostas                                                                            | Médio | Corrigido em `src/server.ts`                                                  |
| 2   | Fonte carregada do Google Fonts (a página falava com terceiros, vazando o IP e contrariando "100% no seu navegador") | Médio | Corrigido: DM Sans hospedada no próprio site (`@fontsource-variable/dm-sans`) |
| 3   | Workflows do GitHub sem `permissions` (token com permissões padrão)                                                  | Baixo | Corrigido: `contents: read` no topo; o job de deploy mantém só o que precisa  |
| 4   | 42 componentes de UI e 33 pacotes sem uso (superfície de dependências desnecessária)                                | Baixo | Removidos                                                                     |
| 5   | Actions do GitHub fixadas por tag (`@v4`), não por SHA                                                               | Baixo | Aceito; revisar se o repositório crescer                                      |
| 6   | Container de prod local roda como root                                                                               | Baixo | Aceito: só uso local, não é o deploy                                          |

Sem achados: `npm audit` das dependências de produção (0 vulnerabilidades), segredos no repositório (nenhum; a chave Pix é pública por natureza), XSS (nenhum `dangerouslySetInnerHTML`, `innerHTML` ou `eval`; a página de erro é estática), links externos (`rel="noopener noreferrer"`).

## Cabeçalhos (src/server.ts)

- `Content-Security-Policy`: `default-src 'self'`, `connect-src 'self' blob: data:` (a página só fala com a própria origem, então a foto não tem para onde sair), `img-src 'self' data: blob:`, `font-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`, `base-uri 'self'`, `form-action 'self'`. `script-src` e `style-src` mantêm `'unsafe-inline'` (scripts/estilos inline do SSR) e `'wasm-unsafe-eval'` (detector facial).
- `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` sem câmera, microfone, geolocalização e pagamento.

Verificado no navegador com a CSP ativa: upload, análise do rosto, recorte, geração do PDF e fonte, sem nenhuma violação.

## Regras para mudanças futuras

- Qualquer chamada de rede nova exige ajustar `connect-src` e passa pela regra de privacidade (`docs/principios.md`; exceção só da SPEC-08).
- Chaves de API (IA, SPEC-08) só como secrets do Worker, nunca no front ou no repositório.
- Rodar `npm audit --omit=dev` antes de publicar.
