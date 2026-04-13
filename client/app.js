const tierSelect = document.getElementById('tier');
const fetchBtn = document.getElementById('fetchBtn');
const upgradeBtn = document.getElementById('upgrade');
const remainingEl = document.getElementById('remaining');
const statusEl = document.getElementById('status');

async function callApi() {
  const apiKey = tierSelect.value;
  statusEl.textContent = `Requesting /api with x-api-key: ${apiKey}...`;

  try {
    const res = await fetch('/api', {
      headers: { 'x-api-key': apiKey },
    });
    const data = await res.json();

    if (res.status === 429) {
      statusEl.textContent = `429 Rate limited. Retry-After: ${res.headers.get('Retry-After')}s\n` + JSON.stringify(data, null, 2);
      remainingEl.textContent = data.remaining ?? 0;
      if (apiKey === 'free_user') {
        upgradeBtn.style.display = 'inline-block';
      }
      return;
    }

    upgradeBtn.style.display = 'none';
    statusEl.textContent = `${res.status} OK\n` + JSON.stringify(data, null, 2);
    remainingEl.textContent = data.remaining ?? '—';
  } catch (err) {
    statusEl.textContent = `Network error: ${err.message}`;
  }
}

fetchBtn.addEventListener('click', callApi);
tierSelect.addEventListener('change', () => {
  upgradeBtn.style.display = 'none';
});
