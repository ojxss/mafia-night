# Mafia Night

البدء بالمرحلة الأولى، وعدم الانتقال للميزات المتقدمة قبل اختبار اللعب الأساسي.

The full spec is in the attached file "MAFIA NIGHT — EXECUTIVE DEVELOPMENT PROMPT". Build only Stage One — Fully Playable Core Game (section 18): Arabic homepage, English language switch, registration and guest access, room creation and joining, waiting room, illustrated role cards, automatic and manual role distribution, night and day phases, discussion and voting, game results, ghost and spectator modes, host controls. Do not start Stage Two features (LiveKit voice, host voice, narration, full music/effects, host replacement elections, statistics/leaderboards, achievements, advanced role customization, administration) until the core gameplay has been tested. Follow the spec's rules on Arabic-first RTL, visual design, server-authoritative backend, RLS and never exposing secret roles, and test with multiple independent user sessions.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/93f3d6c7-b210-4dbf-86a5-461c209364b2).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
