# Noctis

Extensão do Chrome que aplica modo escuro a todos os sites. É uma releitura independente, para uso local, feita a partir do código aberto do Dark Reader 4.9.135 (licença MIT, veja [LICENSE](LICENSE)).

- **Nome no Chrome:** Noctis
- **ID fixo:** `knhbfkhkepphmoplahjlhlallggiipeb`
- **Versão:** 1.8.0
- **Ícone:** lua crescente sobre um disco azul-noite

## Painel e configurações

Tudo no painel vale **só para o site atual** (todas as abas dele):

- **A lua** indica o estado do site: cheia quando a página está escura, minguante quando não está. Abaixo, o estado explicado (site desligado, automático claro agora, site já escuro, página protegida, aba que precisa recarregar).
- **Ligado / Automático / Desligado** é o modo do site. "Automático" segue a automação (sistema, horário ou localização). Sites sem escolha própria seguem o **modo padrão** das Configurações; escolher no painel o próprio padrão remove a escolha do site.
- **Ajustes** (modo Escuro/Claro, geração, brilho, contraste, sépia, tons de cinza) criam o tema do site no primeiro ajuste. "Usar ajustes padrão" volta o site ao tema das Configurações.
- **Modo Escuro:** fundo `#121212` e texto `#e6e6e6` (≈15,6:1), em cinzas puros. Sites que já são escuros também caem nessas cores.
- **Texto:** só muda de cor se ficaria ilegível no fundo do modo; texto já legível fica com a cor original, e o recolorido sempre chega ao contraste mínimo escolhido.
- **Melhorar o texto (painel → Texto, por site; padrão nas Configurações → Aparência):** Nítido (contorno de 0,3 px), Leitura (fonte das Configurações e espaço 1,6 entre linhas em parágrafos, listas, citações e tabelas), AAA (contraste mínimo 7:1 em vez do AA 4,5:1) e Tamanho mínimo (12, 14 ou 16 px; no modo Equilibrado).
- **Imagens:** fotos, mapas, vídeos e canvas não são alterados, nem pelas correções embutidas por site; só ícones, logos e fórmulas transparentes da cor do fundo são invertidos.
- **Modo Claro:** fundo branco `#ffffff` e texto `#1f1f1f` (≈16,1:1), sem sépia. Clareia também sites escuros: fundo escuro vira claro, texto claro vira escuro, controles e barras de rolagem ficam claros. Na geração Equilibrado (motor dinâmico); as gerações Rápido, Cores fiéis e Leve ainda não clareiam sites escuros.

Uma mudança feita no painel atualiza só as abas daquele site ([settings-change-scope.ts](src/background/settings-change-scope.ts)). As regras de decisão ficam em [site-mode.ts](src/utils/site-mode.ts) e [site-darkness.ts](src/utils/site-darkness.ts), usadas pelo background e pelo painel.

Configurações de versões anteriores são convertidas automaticamente: as listas de sites herdadas (`enabledFor`, `disabledFor`, "escurecer só os sites da lista") viram modos por site ([site-modes-migration.ts](src/utils/site-modes-migration.ts)), inclusive em arquivos importados.

As **Configurações** são uma página única em português, com índice lateral: Geral, Aparência, Sites, Automação, Atalhos, Avançado e Sobre.

- **Geral → Modo padrão para sites:** Ligado, Automático ou Desligado para sites sem escolha própria.
- **Geral → "Respeitar sites que já são escuros":** sites com tema escuro próprio ficam como estão, a menos que o site esteja em Ligado por escolha própria.
- **Sites:** a lista de sites com modo próprio, com troca de modo, remoção e inclusão.
- **Aparência → Imagens e fundos:** imagens não são alteradas; no padrão, só ícones e logos transparentes da cor do fundo são invertidos para não sumir. Outras opções: escurecer imagens claras no modo Escuro, ou nunca alterar nem ícones; e escurecer fotos e vídeos de 0 a 50%. Valem no modo Equilibrado. A decisão sobre imagens de fundo fica em [background-image-treatment.ts](src/inject/dynamic-theme/background-image-treatment.ts).

As configurações ficam só neste computador por padrão. A sincronização com a conta Google pode ser ligada em Configurações → Avançado.

O código do painel fica em [src/ui/popup/noctis-panel/](src/ui/popup/noctis-panel/), com as regras em funções puras (`model/`) testadas em [tests/unit/noctis/popup/](tests/unit/noctis/popup/).

## Independência do projeto original

O Noctis não faz contato com a infraestrutura do Dark Reader:

- as correções de sites (`src/config/`) vêm embutidas e não são sincronizadas;
- não há notícias, página de desinstalação, página de ajuda aberta na instalação, ativação paga nem links de doação;
- as páginas da extensão não têm links externos. A CSP declara `navigate-to 'self'`, mas o Chrome ignora essa diretiva (registra "Unrecognized Content-Security-Policy directive"); quem garante a ausência de links é o teste abaixo;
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
| 1.1.0 | Painel novo "site primeiro" com a lua como interruptor, aba Appearance nas Opções, paleta Noctis em toda a interface, sincronização desligada por padrão, remoção do modo Plus e dos alvos não MV3, barreira de fetch testada de ponta a ponta |
| 1.2.0 | Lua com resposta imediata, estados explicados no painel, modo de geração por site com nomes simples, imagens de fundo e fotos configuráveis, Configurações em página única em português |
| 1.3.0 | Lua só como indicador e interruptor "Escurecer este site", "Padrão" no lugar de "Automático" no modo de geração, ajustes recalculam só as abas visíveis, testes da página de Configurações, do modo por site e dos modos de imagem |
| 1.4.0 | Tema provisório: a página escurece na hora ao ligar o Noctis, e o tema completo assume depois da próxima pintura |
| 1.8.0 | Fase 3: melhorar o texto por site — contraste mínimo AA/AAA garantido no texto recolorido, texto nítido, modo leitura (fonte e espaço entre linhas) e tamanho mínimo da fonte |
| 1.7.0 | Fase 2: imagens não são alteradas (sem esconder, inverter ou recolorir fotos; correções embutidas não invertem mapas, canvas, vídeos e fotos), só ícones transparentes que sumiriam são invertidos; texto só muda de cor se ficaria ilegível (AA 4,5:1) |
| 1.6.0 | Modo Claro de verdade (clareia sites escuros, branco sem sépia, controles claros) e calibração: Escuro `#121212`/`#e6e6e6`, Claro `#ffffff`/`#1f1f1f`, cinzas puros; cores antigas salvas migradas; status "Claro neste site" |
| 1.5.0 | Tudo por site: Ligado/Automático/Desligado do painel valem só para o site atual; ajustes sempre do site; sem o interruptor "Escurecer este site"; modo padrão e lista de sites nas Configurações; migração das listas antigas; mudança atualiza só as abas do site |
