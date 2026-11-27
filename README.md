# Alya's Homework

Listen-and-write homework (Dream House words). The child writes in her own notebook; the page only plays the sounds.

1. Cards – tap to turn: English (English voice) / Turkish (Turkish voice)
2. About Me – listen and write a short paragraph about herself (normal / slow)
3. Write 5 Times – listen and write every word or sentence five times
4. Check Time – the right spelling appears; she marks ✓ / ✗ and rewrites the wrong ones five times

```bash
npm install
npm run dev      # http://localhost:5200
npm run voices   # after changing src/content.ts (needs internet + pip install edge-tts)
npm run build
```
Today's homework is in `src/content.ts` (`ABOUT_ME`, `FIVE_TIMES`, `DECKS`). All clips are loaded before the start and played with Web Audio, with the silence at both ends cut off.
