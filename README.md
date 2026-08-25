<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Impulsiona Flow

Plataforma da Agência Impulsiona para gestão de conteúdos, aprovação de posts
e portal do cliente.

## Estrutura de acesso

- `/` — **site institucional** da agência (público).
- `/login` — **área da equipe** (login com senha única ou Firebase).
- `/app` — painel interno após o login.
- `/?p=<slug-do-cliente>` — **portal do cliente** com acesso direto por link,
  sem necessidade de login. O `slug` é o nome do cliente em minúsculas com
  hífens (ex.: "Loja Teste" → `loja-teste`).

## Autenticação

Há dois modos, escolhidos automaticamente pela configuração:

1. **Senha única da agência** (padrão) — toda a equipe entra com a mesma senha,
   definida em `VITE_AGENCY_PASSWORD`.
2. **Firebase Authentication** (opcional) — preencha as variáveis
   `VITE_FIREBASE_*` para validar e-mail + senha reais. O SDK é carregado sob
   demanda; sem configuração, o app usa a senha única.

> Por ser um app front-end, a senha única fica no bundle e serve como barreira
> simples. Para segurança real, configure o Firebase.

Os dados dos clientes são persistidos no `localStorage` do navegador, então
sobrevivem a recarregamentos e permitem que os links de portal funcionem no
mesmo dispositivo. Para compartilhamento entre dispositivos, integre um backend
(ex.: Firebase Firestore).

## Rodar localmente

**Pré-requisitos:** Node.js

1. Instale as dependências: `npm install`
2. Copie `.env.example` para `.env.local` e ajuste os valores (senha da agência,
   Firebase, etc.).
3. Rode o app: `npm run dev`
4. Build de produção: `npm run build` (saída em `dist/`).

View original in AI Studio: https://ai.studio/apps/drive/1HO01_MpS9nMMfug7Ft_40_8B-l6Ng0_N
