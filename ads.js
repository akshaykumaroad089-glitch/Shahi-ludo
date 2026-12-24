// Release se pehle: apni AdMob unit IDs yahan likhein aur TESTING=false karein
  // Asli unit IDs lag chuki hain. TESTING=false sirf release ke waqt karein
const TESTING = true;
const BANNER_ID = 'ca-app-pub-8922916995748009/2249653456';
const FULL_ID = 'ca-app-pub-8922916995748009/1696128842';  // Google test ID

const AdMob = window.Capacitor?.Plugins?.AdMob;
let loaded = false;

async function loadAd() {
  try { await AdMob.prepareInterstitial({ adId: FULL_ID, isTesting: TESTING }); loaded = true; }
  catch (e) { loaded = false; }
}

// Game khatam hone ke baad, "Naya game" par full screen ad
async function showAd() {
  if (!AdMob) return;
  if (!loaded) { loadAd(); return; }
  loaded = false;
  try { await AdMob.showInterstitial(); } catch (e) {}
  loadAd();
}

(async () => {
  if (!AdMob) return; // browser mein ads nahi chalte
  try {
    await AdMob.initialize();
    let c = await AdMob.requestConsentInfo();
    if (c.isConsentFormAvailable && c.status === 'REQUIRED') c = await AdMob.showConsentForm();
    if (c.canRequestAds === false) return;
    // Banner game ko na dhake
    AdMob.addListener('bannerAdSizeChanged', s => document.body.style.paddingBottom = s.height + 'px');
    await AdMob.showBanner({ adId: BANNER_ID, adSize: 'ADAPTIVE_BANNER', position: 'BOTTOM_CENTER', isTesting: TESTING });
    loadAd();
  } catch (e) { console.log('Ad error', e); }
})();
