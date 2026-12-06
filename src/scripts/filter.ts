/**
 * Client-side filtering for directories. Markup contract:
 *   <form data-filter="list-id" hidden> <select name="country">…</select> … </form>
 *   <p data-filter-count="list-id" data-labels='{"0":"…","1":"…"}'></p>
 *   <ul id="list-id"> <li data-country="spain" data-language="es|ar">…</li> </ul>
 *   <p data-filter-empty="list-id" hidden>…</p>
 * Each item attribute holds "|"-separated tokens. Without JavaScript the form
 * stays hidden and every item is shown. Initial values can come from the URL
 * query string (?country=spain), so "Find support near me" links can pre-filter.
 */
document.querySelectorAll<HTMLFormElement>('form[data-filter]').forEach((form) => {
  const id = form.dataset.filter!;
  const list = document.getElementById(id);
  if (!list) return;
  const items = [...list.querySelectorAll<HTMLElement>(':scope > li')];
  const count = document.querySelector<HTMLElement>(`[data-filter-count="${id}"]`);
  const empty = document.querySelector<HTMLElement>(`[data-filter-empty="${id}"]`);
  const labels = JSON.parse(count?.dataset.labels ?? '{}') as Record<string, string>;
  form.hidden = false;

  const params = new URLSearchParams(location.search);
  for (const el of Array.from(form.elements) as HTMLSelectElement[]) {
    const v = el.name && params.get(el.name);
    if (v && [...el.options].some((o) => o.value === v)) el.value = v;
  }

  const apply = () => {
    const selected = (Array.from(form.elements) as HTMLSelectElement[]).filter((el) => el.name && el.value);
    let visible = 0;
    for (const li of items) {
      const ok = selected.every((el) => (li.dataset[el.name] ?? '').split('|').includes(el.value));
      li.hidden = !ok;
      if (ok) visible++;
    }
    if (count) count.textContent = labels[String(visible)] ?? String(visible);
    if (empty) empty.hidden = visible > 0;
  };
  form.addEventListener('change', apply);
  form.addEventListener('reset', () => setTimeout(apply));
  form.addEventListener('submit', (e) => e.preventDefault());
  apply();
});
