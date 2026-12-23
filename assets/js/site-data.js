/* TooGoodTech — data layer.
   Production file lives at ./channel-data.json (refreshed outside the browser;
   no API key is ever shipped to the client). FALLBACK below mirrors the
   snapshot dated 2026-12-23T21:14:23.6167156Z and is used only if that fetch fails. */

export const FALLBACK = {
    "schemaVersion":  1,
    "source":  "YouTube Data API v3",
    "channelId":  "UCHPes4lqVxxQ0KG8mNfGcAw",
    "handle":  "@toogoodtech",
    "fetchedAt":  "2026-12-23T21:14:23.6167156Z",
    "public":  {
                   "title":  "Too Good Tech",
                   "subscriberCount":  572,
                   "viewCount":  255861,
                   "videoCount":  122
               },
    "creatorAnalytics":  {
                             "source":  "YouTube Studio",
                             "snapshotLabel":  "Creator-provided Studio snapshot",
                             "capturedAt":  "2026-12-04",
                             "window":  "Last 28 days",
                             "uniqueViewersLast28Days":  16100,
                             "age":  {
                                         "13-17":  1.2,
                                         "18-24":  5.2,
                                         "25-34":  31.0,
                                         "35-44":  34.6,
                                         "45-54":  17.5,
                                         "55-64":  8.1,
                                         "65+":  2.5
                                     },
                             "gender":  {
                                            "male":  83.0,
                                            "female":  17.1
                                        },
                             "device":  {
                                            "tv":  25.2,
                                            "desktop":  27.2,
                                            "mobile":  41.1,
                                            "tablet":  6.3
                                        },
                             "geographyLast28Days":  {
                                                         "United States":  36.9,
                                                         "India":  17.9,
                                                         "Indonesia":  6.5,
                                                         "United Kingdom":  3.7,
                                                         "Canada":  3.6
                                                     },
                             "geographyMetric":  "Views",
                             "geographyWindow":  "Last 28 days",
                             "geographyContentFilter":  "All",
                             "geographyCapturedAt":  "2026-12-04",
                             "audienceType":  {
                                                  "new":  96.8,
                                                  "casual":  3.1,
                                                  "regular":  0.0
                                              }
                         },
    "brandProof":  {
                       "paidPartnerships":  7,
                       "paidPartnerNames":  [
                                                "FIFINE",
                                                "Hume Health",
                                                "Stellar Data Recovery",
                                                "NUBWO",
                                                "Arboleaf",
                                                "UQO",
                                                "Plaud"
                                            ],
                       "productCollaborations":  9,
                       "productCollaborationNames":  [
                                                         "Keychron",
                                                         "Neewer",
                                                         "Sabrent",
                                                         "Aeocky",
                                                         "USmile",
                                                         "Xvive",
                                                         "SOUNDPEATS",
                                                         "LiberNovo",
                                                         "Etour"
                                                     ],
                       "featuredCampaign":  {
                                                "brand":  "Hume Health",
                                                "videoId":  "h-HXN-outqk",
                                                "title":  "Hume Band 2.0 Review — A Huge Upgrade, But Not Perfect",
                                                "publishedAt":  "2026-08-06T15:29:57-07:00",
                                                "views":  34872,
                                                "likes":  237,
                                                "comments":  77
                                            }
                   },
    "recentVideos":  [
                         {
                             "id":  "T7BLgrXZOTA",
                             "title":  "I Tested a $1,283 Ergonomic Chair… Now I Get It",
                             "publishedAt":  "2026-12-15T19:56:49Z",
                             "views":  1249,
                             "likes":  2,
                             "comments":  2,
                             "duration":  "PT8M21S"
                         },
                         {
                             "id":  "JzAsDqurkkM",
                             "title":  "Can a $45 Mic Actually Sound Professional?",
                             "publishedAt":  "2026-12-10T17:00:15Z",
                             "views":  394,
                             "likes":  6,
                             "comments":  6,
                             "duration":  "PT5M8S"
                         },
                         {
                             "id":  "y0NseUzHFnI",
                             "title":  "RGB on a Mic Boom Arm?! FIFINE BM66 Pro vs BM88 Pro",
                             "publishedAt":  "2026-12-03T18:30:29Z",
                             "views":  3375,
                             "likes":  5,
                             "comments":  2,
                             "duration":  "PT7M46S"
                         },
                         {
                             "id":  "-ZbqTWnFIFA",
                             "title":  "My Basement KILLED my PC... Aeocky 50 Pint Dehumidifier",
                             "publishedAt":  "2026-11-11T22:59:26Z",
                             "views":  10936,
                             "likes":  5,
                             "comments":  9,
                             "duration":  "PT6M9S"
                         },
                         {
                             "id":  "8DFPzUA7Y9Y",
                             "title":  "FIFINE AM8PROT vs. Shure MV7X: Are You Serious...",
                             "publishedAt":  "2026-10-27T20:55:42Z",
                             "views":  860,
                             "likes":  12,
                             "comments":  19,
                             "duration":  "PT11M4S"
                         },
                         {
                             "id":  "cHCOJgNCj4U",
                             "title":  "Is a $13 Wallet Tracker Any Good? UQO T2 Review",
                             "publishedAt":  "2026-10-25T21:46:21Z",
                             "views":  2962,
                             "likes":  8,
                             "comments":  16,
                             "duration":  "PT7M21S"
                         }
                     ]
};

export const CHANNEL_DATA_URL = './channel-data.json';

export async function loadChannelData(url = CHANNEL_DATA_URL) {
  try {
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) throw new Error('channel-data.json unavailable (' + res.status + ')');
    const c = await res.json();
    if (!c?.public?.viewCount || !c?.fetchedAt) throw new Error('channel-data.json malformed');
    return { data: c, live: true };
  } catch (err) {
    console.info('TooGoodTech: using embedded snapshot —', err.message);
    return { data: FALLBACK, live: false };
  }
}

export function fmt(n) {
  n = Math.round(Number(n) || 0);
  if (n >= 1e6) return (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M';
  if (n >= 1e3) return (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'K';
  return String(n);
}
export function fullNum(n) { return Math.round(Number(n) || 0).toLocaleString('en-US'); }

export function parseDuration(iso) {
  const m = /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(iso || '');
  if (!m) return '';
  const h = +m[1] || 0, min = +m[2] || 0, s = +m[3] || 0;
  return h ? h + ':' + String(min).padStart(2, '0') + ':' + String(s).padStart(2, '0')
           : min + ':' + String(s).padStart(2, '0');
}

export function ago(iso) {
  if (!iso) return '';
  const d = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (d < 3600) return Math.max(1, Math.floor(d / 60)) + 'm ago';
  if (d < 86400) return Math.floor(d / 3600) + 'h ago';
  if (d < 2592000) return Math.floor(d / 86400) + 'd ago';
  if (d < 31536000) return Math.floor(d / 2592000) + 'mo ago';
  return Math.floor(d / 31536000) + 'y ago';
}

export function longDate(iso) {
  try {
    return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'America/Chicago' }).format(new Date(iso));
  } catch { return ''; }
}

export function isStale(iso, days = 21) {
  return (Date.now() - new Date(iso).getTime()) / 86400000 > days;
}

export const watchUrl = (id) => 'https://www.youtube.com/watch?v=' + encodeURIComponent(id);
export const thumbUrl = (id, q = 'hqdefault') => 'https://i.ytimg.com/vi/' + id + '/' + q + '.jpg';

/* Category labels are editorial, derived from each video's own subject. */
const CATEGORY = {
  T7BLgrXZOTA: 'Desk Setup',
  JzAsDqurkkM: 'Audio',
  y0NseUzHFnI: 'Creator Gear',
  '-ZbqTWnFIFA': 'Smart Home',
  '8DFPzUA7Y9Y': 'Audio',
  cHCOJgNCj4U: 'Everyday Tech',
  Gp6tK6jcvr8: 'Audio',
  VKxyFxZWd4U: 'Audio',
  x_xKpzu8_wQ: 'Health Tech',
  P9wPVeOf2tY: 'Smart Home',
  '2pP-SNxUZps': 'Audio',
  iG0tiBATHlQ: 'Keyboards',
  t6nAgEWURKE: 'Audio',
  'h-HXN-outqk': 'Wearables',
  _uQBnNE71Ds: 'Desk Setup',
  vyO3QzSO4Gc: 'Smart Home',
  'W-88B2ch21g': 'Creator Gear'
};
export const categoryOf = (id) => CATEGORY[id] || 'Review';

/* Brand relationships, exactly as recorded in channel-data.json brandProof. */
export const BRANDS = [
  { name: 'FIFINE', category: 'Microphones & audio', url: 'https://fifinemicrophone.com', kind: 'Paid' },
  { name: 'Hume Health', category: 'Health & wellness tech', url: 'https://humehealth.com', kind: 'Paid' },
  { name: 'Stellar Data Recovery', category: 'Software', url: 'https://stellarinfo.com', kind: 'Paid' },
  { name: 'NUBWO', category: 'Gaming audio', url: 'https://www.nubwo.com', kind: 'Paid' },
  { name: 'Arboleaf', category: 'Smart wellness', url: 'https://www.arboleaf.com', kind: 'Paid' },
  { name: 'UQO', category: 'Smart trackers', url: 'https://www.youtube.com/watch?v=cHCOJgNCj4U', kind: 'Paid' },
  { name: 'Plaud', category: 'AI voice recorders', url: 'https://www.plaud.ai', kind: 'Paid' },
  { name: 'Keychron', category: 'Mechanical keyboards', url: 'https://keychron.com', kind: 'Collab' },
  { name: 'Neewer', category: 'Lighting & photography', url: 'https://neewer.com', kind: 'Collab' },
  { name: 'Sabrent', category: 'Storage & accessories', url: 'https://sabrent.com', kind: 'Collab' },
  { name: 'Aeocky', category: 'Home air & dehumidifiers', url: 'https://www.aeocky.com', kind: 'Collab' },
  { name: 'USmile', category: 'Oral care tech', url: 'https://www.usmile.com', kind: 'Collab' },
  { name: 'Xvive', category: 'Wireless audio', url: 'https://xvive.com/audio/', kind: 'Collab' },
  { name: 'SOUNDPEATS', category: 'Earbuds & audio', url: 'https://www.soundpeats.com', kind: 'Collab' },
  { name: 'LiberNovo', category: 'Ergonomic seating', url: 'https://www.libernovo.com', kind: 'Collab' },
  { name: 'Etour', category: 'USB microphones', url: 'https://www.youtube.com/watch?v=JzAsDqurkkM', kind: 'Collab' }
];

export const FORMSPREE_ENDPOINT = 'https://formspree.io/f/mjglwkgw';

/* ── DOM hydration ───────────────────────────────────────────────
   Pages print the snapshot values as real markup so they paint instantly
   and survive a missing JSON file; these helpers then reconcile that markup
   with ./channel-data.json when it loads. */

export function hydrateNumbers(root, data) {
  const map = {
    subs: data.public.subscriberCount,
    views: data.public.viewCount,
    videos: data.public.videoCount,
    unique: data.creatorAnalytics?.uniqueViewersLast28Days,
    paid: data.brandProof?.paidPartnerships,
    collabs: data.brandProof?.productCollaborations
  };
  root.querySelectorAll('[data-num]').forEach((el) => {
    const v = map[el.dataset.num];
    if (v == null) return;
    const style = el.dataset.numStyle || 'compact';
    if (el.hasAttribute('data-count-to')) el.dataset.countTo = String(v);
    el.textContent = style === 'full' ? fullNum(v) : fmt(v);
  });
  const label = longDate(data.fetchedAt);
  root.querySelectorAll('[data-snapshot-date]').forEach((el) => { el.textContent = label; });
  if (isStale(data.fetchedAt)) {
    root.querySelectorAll('[data-freshness]').forEach((el) => {
      el.textContent = 'Snapshot due for refresh';
      el.style.color = '#f0b429';
    });
  }
}

export function hydrateVideoSlots(root, videos) {
  root.querySelectorAll('[data-video-slot]').forEach((card) => {
    const v = videos[Number(card.dataset.videoSlot)];
    if (card.dataset.tgtDisplay === undefined) card.dataset.tgtDisplay = card.style.display || '';
    if (!v) { card.style.display = 'none'; card.setAttribute('aria-hidden', 'true'); return; }
    card.style.display = card.dataset.tgtDisplay;
    card.removeAttribute('aria-hidden');
    if (card.tagName === 'A') card.href = watchUrl(v.id);
    const q = (sel) => card.querySelector(sel);
    const thumb = q('[data-v-thumb]');
    if (thumb) { thumb.src = thumbUrl(v.id, thumb.dataset.vThumb || 'hqdefault'); thumb.alt = 'Thumbnail — ' + v.title; }
    const title = q('[data-v-title]'); if (title) title.textContent = v.title;
    const cat = q('[data-v-cat]'); if (cat) cat.textContent = categoryOf(v.id);
    const views = q('[data-v-views]'); if (views) views.textContent = v.views > 0 ? fmt(v.views) + ' views' : 'Just published';
    const when = q('[data-v-ago]'); if (when) when.textContent = ago(v.publishedAt);
    const dur = q('[data-v-dur]'); if (dur) dur.textContent = parseDuration(v.duration);
  });
}

export function hydrateCampaign(root, data) {
  const c = data.brandProof?.featuredCampaign;
  if (!c) return;
  root.querySelectorAll('[data-campaign-link]').forEach((a) => { a.href = watchUrl(c.videoId); });
  root.querySelectorAll('[data-campaign-title]').forEach((el) => { el.textContent = c.title; });
  root.querySelectorAll('[data-campaign-views]').forEach((el) => { el.textContent = fmt(c.views); });
  root.querySelectorAll('[data-campaign-engagements]').forEach((el) => {
    el.textContent = fmt((+c.likes || 0) + (+c.comments || 0));
  });
}

export async function hydratePage(root, url) {
  if (!root) return null;
  const { data } = await loadChannelData(url);
  hydrateNumbers(root, data);
  hydrateVideoSlots(root, data.recentVideos || []);
  hydrateCampaign(root, data);
  return data;
}
