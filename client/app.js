const tierSelect = document.getElementById('tier');
const fetchBtn = document.getElementById('fetchBtn');
const upgradeBtn = document.getElementById('upgrade');
const remainingEl = document.getElementById('remaining');
const statusEl = document.getElementById('status');
const banner = document.getElementById('banner');

let paymentLink = '#';

async function loadConfig() {
  try {
    const res = await fetch('/config');
    const cfg = await res.json();
    paymentLink = cfg.paymentLink;
    upgradeBtn.href = buildPaymentUrl();
  } catch {}
}

function buildPaymentUrl() {
  const sep = paymentLink.includes('?') ? '&' : '?';
  return `${paymentLink}${sep}client_reference_id=pro_user`;
}

function showUpgrade(reason) {
  upgradeBtn.href = buildPaymentUrl();
  upgradeBtn.style.display = 'inline-block';
  if (reason) {
    banner.textContent = reason;
    banner.className = 'banner';
    banner.style.display = 'block';
  }
}

function hideUpgrade() {
  upgradeBtn.style.display = 'none';
  banner.style.display = 'none';
}

async function callApi() {
  const apiKey = tierSelect.value;
  statusEl.textContent = `Requesting /api with x-api-key: ${apiKey}...`;
  hideUpgrade();

  try {
    const res = await fetch('/api', { headers: { 'x-api-key': apiKey } });
    const data = await res.json();

    if (res.status === 402) {
      statusEl.textContent = `402 Payment Required\n` + JSON.stringify(data, null, 2);
      remainingEl.textContent = '🔒';
      showUpgrade('Pro tier requires an active subscription.');
      return;
    }

    if (res.status === 429) {
      statusEl.textContent = `429 Rate Limited. Retry-After: ${res.headers.get('Retry-After')}s\n` + JSON.stringify(data, null, 2);
      remainingEl.textContent = data.remaining ?? 0;
      if (apiKey === 'free_user') {
        showUpgrade("You've hit the free-tier limit. Upgrade for 20× the throughput.");
      }
      return;
    }

    statusEl.textContent = `${res.status} OK\n` + JSON.stringify(data, null, 2);
    remainingEl.textContent = data.remaining ?? '—';
  } catch (err) {
    statusEl.textContent = `Network error: ${err.message}`;
  }
}

fetchBtn.addEventListener('click', callApi);
tierSelect.addEventListener('change', hideUpgrade);

if (new URLSearchParams(location.search).get('upgraded') === '1') {
  banner.textContent = '✅ Subscription activated. Try pro_user now.';
  banner.className = 'banner success';
  banner.style.display = 'block';
  tierSelect.value = 'pro_user';
  upgradeBtn.style.display = 'none';
  statusEl.textContent = 'Pro unlocked. Click "Fetch /api" to try it.';
  remainingEl.textContent = '—';
  history.replaceState({}, '', '/');
}

loadConfig();
