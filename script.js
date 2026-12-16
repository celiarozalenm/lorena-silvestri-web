// Mobile menu.
(function () {
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.getElementById('site-nav');
  if (!toggle || !nav) return;
  const desktop = window.matchMedia('(min-width: 860px)');

  let animTimer;
  const setOpen = (open) => {
    document.documentElement.classList.add('menu-anim');
    clearTimeout(animTimer);
    animTimer = setTimeout(() => document.documentElement.classList.remove('menu-anim'), 250);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    nav.classList.toggle('is-open', open);
    document.documentElement.classList.toggle('menu-open', open);
  };

  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', (event) => {
    if (event.target.closest('a')) setOpen(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav.classList.contains('is-open')) {
      setOpen(false);
      toggle.focus();
    }
  });
  desktop.addEventListener('change', () => setOpen(false));
})();

// Contact form.
// If data-endpoint is set (Formspree, Web3Forms or similar), the form posts there.
// Without it, it opens the visitor's email app with the message ready for data-mailto.
(function () {
  const form = document.getElementById('contact-form');
  if (!form) return;
  const status = document.getElementById('form-status');

  const setStatus = (text, kind) => {
    status.textContent = text;
    status.className = 'form-status' + (kind ? ' ' + kind : '');
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (!form.checkValidity()) {
      setStatus('Revisa los campos. Nombre, email, tipo de ayuda y qué quieres conseguir son obligatorios.', 'error');
      form.reportValidity();
      return;
    }

    const data = new FormData(form);
    const endpoint = form.dataset.endpoint;

    if (endpoint) {
      setStatus('Enviando…');
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          body: data,
          headers: { Accept: 'application/json' },
        });
        if (!res.ok) throw new Error(res.statusText);
        form.reset();
        setStatus('¡Gracias! Te escribo en cuanto lo lea.', 'ok');
      } catch (err) {
        setStatus('No se ha podido enviar. Prueba de nuevo o escríbeme a ' + form.dataset.mailto + '.', 'error');
      }
      return;
    }

    const body = [
      'Nombre: ' + data.get('nombre'),
      'Email: ' + data.get('email'),
      'Necesidad: ' + data.get('necesidad'),
      '',
      'Qué quiero conseguir:',
      data.get('descripcion'),
      '',
      'Plazos y recursos:',
      data.get('recursos') || '-',
      '',
      'Cómo te he conocido: ' + (data.get('origen') || '-'),
    ].join('\n');

    const subject = 'Mi reto: ' + data.get('necesidad');
    window.location.href =
      'mailto:' + form.dataset.mailto +
      '?subject=' + encodeURIComponent(subject) +
      '&body=' + encodeURIComponent(body);
    setStatus('Se ha abierto tu correo con el mensaje listo para enviar.', 'ok');
  });
})();
