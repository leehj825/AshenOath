milestone: M5
Create `src/ui/screens.js` (DOM only, no three, under 90 lines). Plain DOM overlay: one full-screen div (position fixed; inset 0; background rgba(8,8,12,.82); color #eee; display flex; flex-direction column; align-items center; justify-content center; gap 14px; z-index 30; font-family sans-serif; text-align center) appended to `document.body`; only one screen at a time (showing a new one removes the old).
Export:
- `showTitle({ hasSave, onNew, onContinue })`: big title '잿빛 서약' (font-size 48px, color #ffd84a) with subtitle 'Ashen Oath' (color #999); buttons '새 게임' (calls onNew) and, only if `hasSave`, '이어하기' (calls onContinue). Each button click hides the screen first.
- `showResult({ title, lines, buttons })`: title (font-size 32px), each string in `lines` as a div, then one `<button>` per `{ label, onClick }` in `buttons`; clicking hides the screen then calls onClick.
- `hideScreen()`: removes the overlay if present.
Buttons style: padding 10px 28px; font-size 18px; cursor pointer; border-radius 6px; border 1px solid #888; background #222; color #eee.
Done when `npm run build` passes (no tests).
