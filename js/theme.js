// Runs before the page is drawn, so a saved dark or light choice never flashes.
try {
  var t = JSON.parse(localStorage.getItem('cryoconvert:v1') || '{}').theme;
  if (t === 'dark' || t === 'light') document.documentElement.dataset.theme = t;
} catch (e) { /* storage unavailable: follow the phone's setting */ }
