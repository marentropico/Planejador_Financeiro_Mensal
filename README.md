# Planejador Financeiro - Guia para APK Android

Este guia detalha os passos para transformar esta aplicação web em um arquivo APK para ser instalado e testado em um dispositivo Android.

As configurações necessárias do **Capacitor** (a ferramenta que transforma a aplicação web em nativa) já foram adicionadas a este projeto.

## Pré-requisitos

Antes de começar, certifique-se de que você tem o ambiente de desenvolvimento Android configurado em seu computador:

1.  **Node.js e npm:** Essencial para gerenciar os pacotes e rodar os comandos.
2.  **Java Development Kit (JDK):** [Faça o download aqui](https://www.oracle.com/java/technologies/downloads/).
3.  **Android Studio:** O ambiente de desenvolvimento oficial do Google para Android. [Faça o download aqui](https://developer.android.com/studio).
    *   Durante a instalação, certifique-se de instalar o **Android SDK** e as **Command-line Tools**.

## Passo 1: Instalar as Dependências

Primeiro, abra um terminal na pasta raiz do projeto e instale todas as dependências listadas no arquivo `package.json`:

```bash
npm install
```

## Passo 2: Adicionar a Plataforma Android

O Capacitor precisa criar uma pasta `android/` que conterá o projeto Android nativo. Rode o seguinte comando:

```bash
npx cap add android
```
Este comando criará a pasta `android` no seu projeto.

**Observação:** Você só precisa rodar este comando uma única vez.

## Passo 3: Sincronizar sua Aplicação Web

Toda vez que você fizer uma alteração no seu código React (nos arquivos `.tsx` ou `.ts`), você precisa "sincronizar" essas mudanças com o projeto Android nativo.

Para facilitar, um script `sync` foi adicionado ao `package.json`. Rode:

```bash
npm run sync
```

Este comando fará o seguinte:
- Copiará todos os seus arquivos web (HTML, JS, CSS, etc.) para dentro do projeto Android.
- Atualizará os plugins e dependências nativas.

## Passo 4: Abrir no Android Studio e Gerar o APK

Com o projeto sincronizado, o próximo passo é abri-lo no Android Studio.

Para facilitar, um script `open:android` foi adicionado ao `package.json`. Rode:

```bash
npm run open:android
```

Isso iniciará o Android Studio com o seu projeto carregado.

### Dentro do Android Studio:

1.  **Aguarde a Sincronização (Gradle Sync):** Pode levar alguns minutos na primeira vez. Espere até que todos os processos na parte inferior da tela terminem.
2.  **Construa o APK:**
    *   No menu superior, vá para `Build` -> `Build Bundle(s) / APK(s)`.
    *   Selecione `Build APK(s)`.
3.  **Localize o APK:** Após a construção terminar, uma notificação aparecerá no canto inferior direito. Clique em **"locate"** para abrir a pasta que contém o arquivo `app-debug.apk`.
4.  **Instale no seu Celular:**
    *   Conecte seu celular Android ao computador com o modo de desenvolvedor e a depuração USB ativados.
    *   Copie o arquivo `app-debug.apk` para o seu celular.
    *   Abra o gerenciador de arquivos do seu celular, encontre o APK e instale-o. (Você talvez precise permitir a instalação de fontes desconhecidas).

## Resumo do Fluxo de Trabalho

1.  Edite seu código React (`.tsx`, etc.).
2.  Rode `npm run sync` no terminal.
3.  No Android Studio, clique no botão "Play" (Run 'app') para instalar e rodar diretamente no seu celular conectado, ou siga o **Passo 4** para gerar um APK novamente.
