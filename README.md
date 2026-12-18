# Noctis

Extensão do Chrome que aplica modo escuro a todos os sites. É uma releitura independente, para uso local, feita a partir do código aberto do Dark Reader 4.9.135 (licença MIT, veja [LICENSE](LICENSE)).

- **Nome no Chrome:** Noctis
- **ID fixo:** `knhbfkhkepphmoplahjlhlallggiipeb`
- **Versão:** 1.0.0
- **Ícone:** lua crescente sobre um disco azul-noite

## Independência do projeto original

O Noctis não faz contato com a infraestrutura do Dark Reader:

- as correções de sites (`src/config/`) vêm embutidas e não são sincronizadas;
- não há notícias, página de desinstalação, página de ajuda aberta na instalação, ativação paga nem links de doação;
- as páginas da extensão não têm links externos. A CSP declara `navigate-to 'self'`, mas o Chrome atual ignora essa diretiva; quem garante a ausência de links é o teste abaixo;
- o git não tem remote do projeto original.

O teste [tests/unit/noctis/noctis-independence.tests.ts](tests/unit/noctis/noctis-independence.tests.ts) varre `src/` e `tasks/` e falha se voltar algum endereço do projeto original, ou a marca em textos, nomes de arquivos exportados e ids (`Dark Reader`, `Dark-Reader`, `'DarkReader-...'`).

Os identificadores técnicos herdados (`--darkreader-*`, `data-darkreader-*`, `darkreader--*`, `window.DarkReader`, os arquivos `dr_*.png`) foram mantidos de propósito: as correções de sites e a integração com páginas dependem deles.

## Build e instalação

Requer Node 22.18 ou mais novo (o build importa arquivos `.ts` direto); o CI usa a versão do [.nvmrc](.nvmrc).

```sh
npm ci
npm run build -- --chrome-mv3   # gera build/release/chrome-mv3/
```

1. Abra `chrome://extensions` e ative o **Modo do desenvolvedor**.
2. Desative outras extensões de modo escuro, porque duas ativas escurecem a página duas vezes.
3. Clique em **Carregar sem compactação** e escolha a pasta `build/release/chrome-mv3`.
4. Depois de um novo build, clique em ↻ no cartão da extensão.

## Estrutura do que é próprio do Noctis

| Caminho | Papel |
| --- | --- |
| `src/noctis/noctis-identity.json` | Nome, descrição, versão, chave pública e ID esperado |
| `tasks/noctis/` | Build da identidade (validação, cálculo do ID, patch do manifest) e gerador de ícones |
| `tests/unit/noctis/` | Testes da identidade e da independência |
| `src/icons/*.png`, `src/ui/assets/images/noctis-*` | Ícones e logotipo do Noctis |

Para gerar os ícones de novo:

```powershell
powershell -ExecutionPolicy Bypass -File tasks/noctis/generate-noctis-icons.ps1
```

## Testes e qualidade

| Comando | O que verifica | Roda no CI |
| --- | --- | --- |
| `npx tsc -p src/tsconfig.json --noEmit` | Tipos | sim |
| `npm run lint` | Lint de `src/`, `tasks/` e `tests/` | sim |
| `npm run test:unit` | Testes unitários, incluindo identidade e independência | sim |
| `CHROME_TEST=1 npx karma start tests/inject/karma.conf.cjs --ci` | Motor de tema no Chrome headless | sim |
| `npm run test:chrome-mv3` | Ponta a ponta com a extensão carregada (abre janelas do Chrome) | não, rodar antes de cada versão |

O CI fica em [.github/workflows/verificacao.yml](.github/workflows/verificacao.yml) e roda em todo push.

Todo código novo ou alterado segue a [política de Clean Code](https://github.com/Ep3rii/minhas-extensoes/blob/main/CLEAN_CODE.md), com TDD.

## Versões

A cada melhoria, atualize `extensionVersion` e `versionName` em `src/noctis/noctis-identity.json`.

| Versão | Mudança |
| --- | --- |
| 1.0.0 | Releitura inicial: identidade Noctis, ícones próprios, sem dependência do projeto original |
