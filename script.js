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
