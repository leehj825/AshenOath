// 스토리 대사창 & 야영/전직 선택 UI

let overlay = null;
let keydown = null;

function makeOverlay(vertical) {
  const el = document.createElement('div');
  el.style.position = 'fixed';
  el.style.left = '50%';
  el.style.width = 'min(720px, 92vw)';
  el.style.background = 'rgba(10,10,16,.88)';
  el.style.color = '#eee';
  el.style.padding = '14px 18px';
  el.style.borderRadius = '8px';
  el.style.fontSize = '16px';
  el.style.zIndex = '20';
  el.style.cursor = 'pointer';
  if (vertical) {
    el.style.top = '50%';
    el.style.transform = 'translate(-50%, -50%)';
  } else {
    el.style.bottom = '24px';
    el.style.transform = 'translateX(-50%)';
  }
  return el;
}

function finishSilently() {
  if (keydown) {
    window.removeEventListener('keydown', keydown);
    keydown = null;
  }
  if (overlay) {
    overlay.remove();
    overlay = null;
  }
}

export function showDialogue(lines, onDone) {
  finishSilently();
  if (!lines || lines.length === 0) {
    if (onDone) onDone();
    return;
  }
  const el = makeOverlay(false);
  const speaker = document.createElement('div');
  speaker.style.fontWeight = 'bold';
  speaker.style.color = '#ffd84a';
  const text = document.createElement('div');
  const hint = document.createElement('div');
  hint.textContent = '클릭하거나 Enter';
  hint.style.fontSize = '12px';
  hint.style.color = '#888';
  el.appendChild(speaker);
  el.appendChild(text);
  el.appendChild(hint);
  document.body.appendChild(el);
  overlay = el;

  let index = 0;
  function render() {
    speaker.textContent = lines[index].speaker;
    text.textContent = lines[index].text;
  }
  render();

  function advance() {
    index++;
    if (index >= lines.length) {
      finishSilently();
      if (onDone) onDone();
    } else {
      render();
    }
  }

  el.addEventListener('click', advance);
  keydown = function (e) {
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') advance();
  };
  window.addEventListener('keydown', keydown);
}

export function showChoice(prompt, options, onPick) {
  finishSilently();
  const el = makeOverlay(true);
  const p = document.createElement('div');
  p.textContent = prompt;
  el.appendChild(p);
  (options || []).forEach((opt, i) => {
    const b = document.createElement('button');
    b.textContent = opt;
    b.style.margin = '6px';
    b.style.padding = '6px 14px';
    b.addEventListener('click', () => {
      finishSilently();
      if (onPick) onPick(i);
    });
    el.appendChild(b);
  });
  document.body.appendChild(el);
  overlay = el;
}

export function isDialogueOpen() {
  return overlay !== null;
}
