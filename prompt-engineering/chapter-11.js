(() => {
  const chapter = document.getElementById('chapter-11');
  if (!chapter) return;
  const find = (root, selector) => root.querySelector(selector);
  const all = (root, selector) => [...root.querySelectorAll(selector)];
  const status = (root, message) => { find(root, '[data-status]').textContent = message; };
  const listen = (root, selector, handler) => find(root, selector).addEventListener('click', handler);
  const copy = async (root, value) => {
    try {
      await navigator.clipboard.writeText(value);
      status(root, 'Copied.');
    } catch {
      const field = find(root, 'textarea[data-copy-fallback]');
      field.hidden = false;
      field.value = value;
      field.focus();
      field.select();
      status(root, 'Use your device’s Copy command to copy the selected text.');
    }
  };
  all(chapter, '[data-practice]').forEach(root => {
    const { options, cases } = JSON.parse(find(root, 'script').textContent);
    const answers = new Map();
    let index = 0;
    const render = () => {
      const [question, correct, explanation] = cases[index];
      find(root, '[data-question]').textContent = `${index + 1} / ${cases.length} · ${question}`;
      const selected = answers.get(index);
      all(root, '[data-answer]').forEach((button, i) => {
        button.setAttribute('aria-pressed', String(options[i] === selected));
      });
      find(root, '[data-score]').textContent = `${[...answers].filter(([i, a]) => cases[i][1] === a).length} correct · ${answers.size} of ${cases.length} answered`;
      status(root, selected === undefined ? '' : `${selected === correct ? 'Correct.' : `Expected: ${correct}.`} ${explanation}`);
      find(root, '[data-prev]').disabled = index === 0;
      find(root, '[data-next]').disabled = index === cases.length - 1;
    };
    all(root, '[data-answer]').forEach((button, i) => button.addEventListener('click', () => {
      answers.set(index, options[i]);
      render();
    }));
    listen(root, '[data-prev]', () => { index--; render(); });
    listen(root, '[data-next]', () => { index++; render(); });
    listen(root, '[data-reset]', () => { answers.clear(); index = 0; render(); });
    render();
  });
  all(chapter, '[data-calculator]').forEach(root => {
    const controls = all(root, 'input');
    const render = () => {
      const values = controls.map(input => Number(input.value));
      controls.forEach((input, i) => { find(input.parentElement, 'output').textContent = values[i]; });
      const [first, second, count, percent] = values;
      const series = root.dataset.calculator === 'tokens'
        ? (() => {
            const unique = first + second * count;
            const repeated = Math.round(first * percent / 100) * count;
            return [unique, repeated, unique + repeated];
          })()
        : (() => {
            const pairs = first * (first - 1) / 2;
            const triples = first < 3 ? 0 : first * (first - 1) * (first - 2) / 6;
            const total = 1 + first + pairs + triples;
            return [1, first, pairs, triples, total, total * second];
          })();
      all(root, 'meter').forEach((meter, i) => {
        meter.max = Math.max(...(root.dataset.calculator === 'workload' ? series.slice(0, 5) : series), 1);
        meter.value = series[i];
        find(meter.parentElement, 'output').textContent = series[i].toLocaleString('en-US');
      });
      if (root.dataset.calculator === 'workload') find(root, '.ch11-generation-unit').parentElement.querySelector('output').textContent = series[5].toLocaleString('en-US');
    };
    root.addEventListener('input', render);
    listen(root, '[data-reset]', () => { root.reset(); render(); });
    render();
  });
  const builder = find(chapter, '[data-ch11-builder]');
  const choices = all(builder, 'input');
  const getSelected = () => choices.filter(input => input.checked).map(input => input.value);
  const updateBuilder = () => {
    const selected = getSelected();
    choices.forEach(input => { input.disabled = selected.length === 3 && !input.checked; });
    all(builder, '[data-slot]').forEach((button, i) => {
      button.disabled = !selected[i];
      button.textContent = selected[i] ? `Remove ${selected[i]}` : `Slot ${i + 1} available`;
    });
    find(builder, '[data-warning]').textContent = ['First-Person Narration', 'Third-Person Narration'].every(name => selected.includes(name))
      ? 'Perspective conflict: both first-person and third-person narration are selected.'
      : `${selected.length}/3 add-ons selected. Review the instructions together before testing.`;
    find(builder, '[data-copy-fallback]').hidden = true;
    status(builder, '');
  };
  builder.addEventListener('change', updateBuilder);
  all(builder, '[data-slot]').forEach((button, i) => button.addEventListener('click', () => {
    const input = choices.filter(choice => choice.checked)[i];
    input.checked = false;
    updateBuilder();
    input.focus();
  }));
  listen(builder, '[data-reset]', () => { builder.reset(); updateBuilder(); });
  listen(builder, '[data-copy]', () => copy(builder, [find(builder, '[data-core]').textContent, ...getSelected()].join('\n')));
  updateBuilder();

  const explorer = find(chapter, '[data-variants]');
  const reveal = () => {
    all(explorer, '[data-variant]').forEach((block, i) => { block.hidden = i !== find(explorer, 'select').selectedIndex; });
  };
  explorer.addEventListener('change', reveal);
  listen(explorer, '[data-reset]', () => { explorer.reset(); reveal(); });
  reveal();

  const studio = find(chapter, '[data-ch11-studio]');
  const updateStudio = () => {
    const text = [
      ...all(studio, '[data-field]').map((input, i) => { const value = input.value.trim(); return i === 0 && value ? '## ' + value.replace(/^#+\s*/, '') : value; }),
      ...all(studio, 'input[type=checkbox]:checked').map(input => input.value),
    ].filter(Boolean).join('\n\n');
    find(studio, 'pre').textContent = text;
    find(studio, '[data-count]').textContent = `${Array.from(text).length} characters`;
    find(studio, '[data-copy-fallback]').hidden = true;
    status(studio, '');
  };
  studio.addEventListener('input', updateStudio);
  listen(studio, '[data-reset]', () => { studio.reset(); updateStudio(); });
  listen(studio, '[data-copy]', () => copy(studio, find(studio, 'pre').textContent));
  updateStudio();

  const example = find(chapter, '[data-copy-example]');
  listen(example, '[data-copy]', () => copy(example, find(example, 'pre').textContent));

  const checklist = find(chapter, '[data-checklist]');
  const items = all(checklist, 'input');
  const key = 'archive-ch11-modular-review-v1';
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(saved)) items.forEach((item, i) => { item.checked = saved[i] === true; });
  } catch {}
  const review = () => {
    const states = items.map(item => item.checked);
    const done = states.filter(Boolean).length;
    find(checklist, 'progress').value = done;
    status(checklist, `${done}/${items.length} reviewed`);
    try { localStorage.setItem(key, JSON.stringify(states)); } catch {}
  };
  checklist.addEventListener('change', review);
  listen(checklist, '[data-reset]', () => { checklist.reset(); review(); });
  review();
})();
