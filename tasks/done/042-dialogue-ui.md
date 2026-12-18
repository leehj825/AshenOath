milestone: M4
Overwrite `src/ui/dialogue.js` (DOM only, no three, under 90 lines). Plain DOM.
Export:
- `showDialogue(lines, onDone)`: `lines` is an array of `{ speaker, text }`. Creates ONE overlay div appended to `document.body` (style: position fixed; left 50%; bottom 24px; transform translateX(-50%); width min(720px, 92vw); background rgba(10,10,16,.88); color #eee; padding 14px 18px; border-radius 8px; font-size 16px; z-index 20; cursor pointer) containing a speaker div (bold, color #ffd84a) and a text div, plus a small hint div '클릭하거나 Enter' (font-size 12px, color #888). Shows `lines[0]`; each click on the overlay or each Enter/Space keydown (window listener) advances to the next line; after the last line the overlay is removed, the keydown listener is removed, and `onDone()` is called (if provided). If `lines` is empty call `onDone` immediately and create nothing. Only one dialogue at a time: if one is open, finish it silently first.
- `showChoice(prompt, options, onPick)`: `options` is an array of strings. Overlay (same style, centered vertically with top 50%) with the prompt text and one `<button>` per option (margin 6px, padding 6px 14px). Clicking a button removes the overlay and calls `onPick(index)`.
- `isDialogueOpen()` -> boolean.
Done when `npm run build` passes (no tests).
