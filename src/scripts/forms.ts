/**
 * Mejora progresiva de formularios con [data-enhance].
 * Sin JavaScript, el formulario se envía de forma normal y el servidor
 * redirige a una página de resultado. Con JavaScript, se envía con fetch y
 * el resultado aparece en la propia página (región aria-live).
 */
interface ApiResult {
  ok: boolean;
  message: string;
  errors?: Record<string, string>;
}

function clearErrors(form: HTMLFormElement) {
  form.querySelectorAll<HTMLElement>('[data-error-for]').forEach((el) => {
    el.textContent = '';
    el.hidden = true;
  });
  form.querySelectorAll('[aria-invalid="true"]').forEach((el) => el.removeAttribute('aria-invalid'));
}

function showErrors(form: HTMLFormElement, errors: Record<string, string>) {
  let first: HTMLElement | null = null;
  for (const [field, message] of Object.entries(errors)) {
    const input = form.elements.namedItem(field);
    const slot = form.querySelector<HTMLElement>(`[data-error-for="${field}"]`);
    if (slot) {
      slot.textContent = message;
      slot.hidden = false;
    }
    if (input instanceof HTMLElement) {
      input.setAttribute('aria-invalid', 'true');
      first ??= input;
    } else if (input instanceof RadioNodeList && input[0] instanceof HTMLElement) {
      first ??= input[0];
    }
  }
  first?.focus();
}

function enhance(form: HTMLFormElement) {
  const status = form.querySelector<HTMLElement>('[data-form-status]');
  const button = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  const busyLabel = button?.dataset.busy;
  const idleLabel = button?.textContent ?? '';

  form.addEventListener('submit', async (event) => {
    // El navegador ya bloquea el envío si faltan campos obligatorios;
    // aquí mostramos además los errores que devuelve el servidor.
    event.preventDefault();
    clearErrors(form);
    if (button) {
      button.disabled = true;
      if (busyLabel) button.textContent = busyLabel;
    }
    if (status) {
      status.className = 'form-status';
      status.textContent = '';
    }

    let result: ApiResult;
    try {
      const res = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
        credentials: 'same-origin',
      });
      result = (await res.json()) as ApiResult;
    } catch {
      result = { ok: false, message: form.dataset.networkError ?? 'Error de conexión.' };
    }

    if (status) {
      status.textContent = result.message;
      status.className = `form-status ${result.ok ? 'is-ok' : 'is-error'}`;
    }
    if (result.ok) {
      form.reset();
      form.classList.add('is-sent');
    } else if (result.errors) {
      showErrors(form, result.errors);
    }
    if (button) {
      button.disabled = false;
      button.textContent = idleLabel;
    }
    if (result.ok || !result.errors || Object.keys(result.errors).length === 0) status?.focus();
  });
}

document.querySelectorAll<HTMLFormElement>('form[data-enhance]').forEach(enhance);
