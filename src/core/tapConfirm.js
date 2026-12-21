// tapConfirm.js: 두 번 같은 키를 눌러야 확정되는 탭-확인 상태기 (pure JS).
export function createTapConfirm() {
  let last = null;
  return {
    tap(key) {
      if (key === last) {
        last = null;
        return 'confirm';
      }
      last = key;
      return 'preview';
    },
    reset() {
      last = null;
    },
  };
}
