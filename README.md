# SoundFaith Games · Daily Bible Quest

A multiple-choice Bible game for **games.soundfaith.app**. Frontend only: React, TypeScript, Vite, Tailwind CSS and Motion. No backend, accounts or environment variables.

## Run it

```bash
npm install
npm run dev       # local development
npm test          # game logic tests
npm run lint
npm run build     # production build in dist/
```

## Deploy to Vercel

1. Push this folder to a Git repository and import it in Vercel (or run `npx vercel --prod` from this folder). `vercel.json` already sets the framework, build output and headers.
2. In the Vercel project, open **Settings → Domains** and add `games.soundfaith.app`.
3. If Vercel doesn't manage DNS for `soundfaith.app`, add the CNAME record Vercel shows for `games`.

## How the game works

| Level | Name | Points per correct answer |
| --- | --- | --- |
| Easy | Seeker | 10 |
| Medium | Disciple | 20 |
| Hard | Scholar | 30 |

- **Daily quest:** three questions per day, the same for every player on the same date and level. The day rolls over at local midnight. The level locks after the first answer.
- **Level ladder:** Medium unlocks after 7 completed Easy quests, and Hard unlocks after 7 completed Medium quests. Once unlocked, you can choose any unlocked level. If your chosen level is locked, the game uses the highest unlocked one.
- **Day streak:** grows when a day's quest is finished (right or wrong) and resets after a missed day.
- **Combo:** consecutive correct answers multiply points, up to 2×.
- **Free play:** unlimited. It serves unseen questions first, then missed ones. After the third daily question, **Keep going** (next to **See results**) continues with bonus questions on the same screen. The results screen has the same button. Bonus questions earn points but don't change the streak.

Progress is stored in the browser's `localStorage`, so it doesn't follow a player across devices or subdomains.

## Editing questions

Questions live in `data/questions/{easy,medium,hard}.txt`, one per line:

```
question|correct answer|wrong|wrong|wrong|book chapter:verse[-verse]
```

Then run:

```bash
npm run questions
```

This validates the files and writes `src/data/*.json`, embedding each verse from the World English Bible. Commit the generated JSON. Each level needs at least 100 questions.

The script reads Bible text from `../bible/src/data` (the SoundFaith reader). Set `BIBLE_DATA_DIR` to use another location. Vercel builds don't need it.

The script lists answers whose wording isn't found in the cited verse. Many are legitimate paraphrases, so check new entries in that list by eye.

Adding questions reshuffles which ones appear in upcoming daily quests. Rewording a question gives it a new ID, so players see it as unanswered.

## Embedding

The app can be framed by `soundfaith.app` and its subdomains only. See `Content-Security-Policy` in `vercel.json`.

Scripture: World English Bible (public domain).
