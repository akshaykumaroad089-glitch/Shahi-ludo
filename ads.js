// Release ke waqt hi TESTING = false karein
const TESTING = true;
const BANNER_ID = 'ca-app-pub-8922916995748009/2249653456';
const FULL_ID = 'ca-app-pub-8922916995748009/1696128842';

const AdMob = window.Capacitor?.Plugins?.AdMob;
let loaded = false;

function showError(where, e) {
  console.log(where, e);
  if (!TESTING) return;
  const d = document.createElement('div');
  d.textContent = where + ': ' + (e?.message || JSON.stringify(e));
  d.style.cssText = 'position:fixed;top:40px;left:0;right:0;background:red;color:white;padding:8px;z-index:99';
  document.body.appendChild(d);
}

async function loadAd() {
  try {
    await AdMob.prepareInterstitial({ adId: FULL_ID, isTesting: TESTING });
    loaded = true;
  } catch (e) { loaded = false; showError('Full ad', e); }
}

async function showAd() {
  if (!AdMob) return;
  if (!loaded) { loadAd(); return; }
  loaded = false;
  try { await AdMob.showInterstitial(); } catch (e) { showError('Show ad', e); }
  loadAd();
}

(async () => {
  if (!AdMob) { if (window.Capacitor) showError('AdMob', 'plugin nahi mila'); return; }
  try { await AdMob.initialize(); } catch (e) { showError('Init', e); }

  try {
    let c = await AdMob.requestConsentInfo();
    if (c.isConsentFormAvailable && c.status === 'REQUIRED') c = await AdMob.showConsentForm();
    if (c.canRequestAds === false) { showError('Consent', 'ads ki ijazat nahi'); return; }
  } catch (e) { showError('Consent', e); }

  try {
    AdMob.addListener('bannerAdSizeChanged', s => document.body.style.paddingBottom = s.height + 'px');
    AdMob.addListener('bannerAdFailedToLoad', e => showError('Banner', e));
    await AdMob.showBanner({ adId: BANNER_ID, adSize: 'ADAPTIVE_BANNER', position: 'BOTTOM_CENTER', isTesting: TESTING });
  } catch (e) { showError('Banner', e); }
  loadAd();
})();
(async () => {
  if (!AdMob) return;
  try {
    const c = await AdMob.requestConsentInfo();
    if (c.privacyOptionsRequirementStatus !== 'REQUIRED') return;
    const b = document.createElement('button');
    b.textContent = 'Privacy settings';
    b.onclick = () => AdMob.showPrivacyOptionsForm().catch(e => showError('Privacy', e));
    document.querySelector('main').appendChild(b);
  } catch (e) { showError('Privacy', e); }
})();
setTimeout(showAd, 10000);
