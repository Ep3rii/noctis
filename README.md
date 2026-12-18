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

O Noctis é construído só para Chrome com Manifest V3 (`npm run build` gera `build/release/chrome-mv3`). O código herdado ainda tem ramos para Firefox, Thunderbird e MV2, protegidos por constantes de compilação (`__FIREFOX_MV2__`, `__THUNDERBIRD__`, `__CHROMIUM_MV2__`) que o build fixa em `false`, então o bundler descarta esses trechos.

Os identificadores técnicos herdados (`--darkreader-*`, `data-darkreader-*`, `darkreader--*`, `window.DarkReader`, os arquivos `dr_*.png`) foram mantidos de propósito: as correções de sites e a integração com páginas dependem deles.

## Atualizar as correções de sites (manual)

As correções em `src/config/` não se atualizam sozinhas. Para trazer as de uma versão mais nova do Dark Reader, sem adicionar remote e com revisão:

```sh
git fetch --depth 1 --no-tags https://github.com/darkreader/darkreader.git refs/tags/v4.9.137
git checkout FETCH_HEAD -- src/config/
git diff --stat -- src/config/          # revisar o que mudou
npm run test:unit                       # formato das correções e independência
```

O teste de independência falha se a lista vier com `darkreader.org` em `dark-sites.config`: apague essa linha. Se algo der errado, `git checkout HEAD -- src/config/` desfaz tudo. Esse procedimento foi testado com a `v4.9.137`.

## Segurança: recursos de outras origens

Para escurecer CSS e imagens de outros domínios, o background baixa esses arquivos a pedido do content script. Duas barreiras usam a mesma regra ([src/utils/public-internet-host.ts](src/utils/public-internet-host.ts)): só passam pedidos para a mesma origem da página ou para hosts públicos em https sem porta.

- No content script: `shouldIgnoreCors`, que também limita a 16 hosts por página.
- No background: [background-fetch-guard.ts](src/background/utils/background-fetch-guard.ts), que usa a origem informada pelo Chrome (`sender.origin`), não a mensagem. Cada recusa gera um log `background_fetch_rejected` nos builds de debug. Nos builds de teste ela começa desligada, porque os servidores de teste usam portas locais; o teste [background-fetch-guard.tests.ts](tests/browser/dynamic/background-fetch-guard.tests.ts) a liga e cobre o caminho de produção.

Risco residual conhecido: um host de intranet com nome e certificado públicos e conteúdo sem login pode ser lido pela página. Os cookies nunca são enviados para outras origens.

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
| `npm run test:chrome-mv3` | Ponta a ponta com a extensão carregada (abre janelas do Chrome), incluindo a barreira de fetch ligada | sim, com `xvfb-run` |

O CI fica em [.github/workflows/verificacao.yml](.github/workflows/verificacao.yml) e roda em todo push.

Todo código novo ou alterado segue a [política de Clean Code](https://github.com/Ep3rii/minhas-extensoes/blob/main/CLEAN_CODE.md), com TDD.

## Versões

A cada melhoria, atualize `extensionVersion` e `versionName` em `src/noctis/noctis-identity.json`.

| Versão | Mudança |
| --- | --- |
| 1.0.0 | Releitura inicial: identidade Noctis, ícones próprios, sem dependência do projeto original |
| 1.0.1 | Arquivos exportados com nome Noctis, segunda barreira para fetch de outras origens, CI, limpeza de código órfão |
