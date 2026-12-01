import Script from 'next/script';

/** Sav Live supplies its own launcher and chat panel from widget.js. */
export default function SavLive() {
  const origin = process.env.NEXT_PUBLIC_SAV_LIVE_ORIGIN;
  const key = process.env.NEXT_PUBLIC_SAV_LIVE_WIDGET_KEY;
  if (!origin || !key || !/^[A-Za-z0-9_-]{32,100}$/.test(key)) return null;

  let url: URL;
  try {
    url = new URL(origin);
  } catch {
    return null;
  }
  const local = ['localhost', '127.0.0.1'].includes(url.hostname);
  if ((url.protocol !== 'https:' && !(local && url.protocol === 'http:')) ||
      url.username || url.password || url.pathname !== '/' || url.search || url.hash) return null;

  return <Script id="sav-live-widget" src={`${url.origin}/widget.js`} data-widget-key={key} strategy="afterInteractive" />;
}
