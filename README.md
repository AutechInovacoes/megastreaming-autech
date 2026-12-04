# Mega Filmes HD — Web + GitHub Pages + Android APK

Projeto completo com interface web responsiva sincronizada com `https://megafilmeshd1.com/` e projeto nativo Android (`android-apk`) configurado para compilação automática via GitHub Actions.

## Estrutura Atualizada
- `.github/workflows/build-apk.yml` — Workflow corrigido com `actions/setup-java@v5` e `gradle/actions/setup-gradle@v4` (Gradle 8.9).
- `android-apk/settings.gradle.kts` & `android-apk/build.gradle.kts` — Configuração raiz do Gradle Kotlin DSL (corrige a falha imediata de build no Actions).
- `android-apk/app/build.gradle.kts` — Módulo Android SDK 35 com Kotlin 2.0.21 e SwipeRefreshLayout.
- `android-apk/app/src/main/java/com/megafilmeshd/app/MainActivity.kt` — Aponta diretamente para `https://autechinovacoes.github.io/mega-filmes-autech/`.
- `index.html`, `css/style.css`, `js/sync-engine.js`, `js/app.js` — Aplicação web hospedada no GitHub Pages com sincronização dinâmica.
