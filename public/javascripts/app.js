const shorturlForm = document.getElementById('shorturl-form');

if (shorturlForm) {
  const modal = document.getElementById('shorturl-modal');
  const result = document.getElementById('shorturl-result');
  const error = document.getElementById('shorturl-error');
  const submitButton = shorturlForm.querySelector('button[type="submit"]');
  const copyStatus = document.getElementById('shorturl-copy-status');

  shorturlForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (submitButton.disabled) return;

    error.hidden = true;
    submitButton.disabled = true;
    submitButton.textContent = 'Création…';

    try {
      const response = await fetch(shorturlForm.action, {
        method: 'POST',
        headers: { 'Accept': 'application/json' },
        body: new URLSearchParams(new FormData(shorturlForm))
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Impossible de raccourcir ce lien.');
      }

      const shortUrl = new URL(`/re/${data.shortCode}`, window.location.origin).href;
      result.href = shortUrl;
      result.textContent = shortUrl;
      copyStatus.textContent = '';
      modal.showModal();
    } catch (err) {
      error.textContent = err.message || 'Une erreur est survenue. Veuillez réessayer.';
      error.hidden = false;
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = 'Raccourcir';
    }
  });

  document.getElementById('shorturl-copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(result.href);
      copyStatus.textContent = 'Lien copié !';
    } catch (err) {
      copyStatus.textContent = 'Copie impossible. Sélectionnez le lien pour le copier manuellement.';
    }
  });
}
