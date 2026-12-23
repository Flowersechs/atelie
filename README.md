# Ateliê

Jogo de criar personagens: corpo, rosto, cabelo, roupas, sapatos, acessórios e cenários, com uma galeria que guarda todos os que você já fez. Vite + TypeScript, sem framework. Os desenhos são SVG gerados por código, sem arquivos de imagem.

    npm install
    npm run dev      # http://localhost:5173 (e no celular, pelo endereço "Network")
    npm test
    npm run build    # gera dist/

- `src/corpo.ts`: medidas dos corpos e desenho da pele. As roupas são calculadas a partir dessas medidas, então servem em todos
- `src/roupas.ts`: blusas, casacos, calças, shorts, saias, vestidos, sapatos, saltos e meias
- `src/cabelos.ts`, `rosto.ts`, `acessorios.ts`, `cenarios.ts`: o resto do acervo
- `src/tinta.ts`: cores, estampas, sombra e contorno
- `src/personagem.ts`: formato salvo, regras (vestido tira calça) e ordem das camadas
- `src/galeria.ts`: onde os personagens ficam guardados
- `src/main.ts`, `style.css`: interface

Para criar uma peça, acrescente uma linha na lista da categoria. Não mude o `id` de peças que já existem: os personagens salvos apontam para ele.

## Android

O APK pronto está em [Releases](https://github.com/Flowersechs/atelie/releases). Para compilar:

    npm run android  # gera android/app/build/outputs/apk/release/app-release.apk

Precisa do JDK 21 (`JAVA_HOME`) e do Android SDK (`ANDROID_HOME`). A chave de assinatura fica fora do repositório, em `~/.config/atelie/`; sem ela, o APK sai com a chave de debug. A cada versão, aumente `versionCode` e `versionName` em `android/app/build.gradle`.

## iPhone

O projeto do Xcode está em `ios/`. Em um Mac com Xcode:

    npm install
    npm run ios      # compila, copia para ios/ e abre o Xcode

No Xcode, em Signing & Capabilities, escolha a sua conta Apple e aperte Run com o iPhone conectado. Com conta gratuita o app vale 7 dias no aparelho; App Store e TestFlight exigem o Apple Developer Program.

Antes de enviar à App Store:

- troque `app.atelie.personagens` (em `capacitor.config.json` e no Xcode) por um identificador seu
- acrescente um `PrivacyInfo.xcprivacy` declarando UserDefaults, usado pela galeria (motivo CA92.1). O app não coleta dados

Sem Mac: abra https://flowersechs.github.io/atelie/ no Safari e use Compartilhar > Adicionar à Tela de Início. Depois de aberto uma vez, funciona sem internet (`public/sw.js`). A galeria do ícone é separada da do Safari.

`npm run site` testa, compila e publica o site na branch `gh-pages`.

## Licença

MIT (veja `LICENSE`). A fonte Gabarito, instalada pelo npm, usa a SIL Open Font License.
