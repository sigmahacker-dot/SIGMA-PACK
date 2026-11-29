// Sigma Pack — the full "What's Included" catalog.
// One product (Lifetime Access, Rs 1,000 one-time) unlocks a private Telegram
// channel carrying all of these tools, guides, courses and bundles.
// Blurbs are short original descriptions written for Sigma Pack.

export interface CatalogItem {
  name: string;
  blurb: string;
}

export interface CatalogCategory {
  title: string;
  icon: string;
  items: CatalogItem[];
}

export const CATALOG: CatalogCategory[] = [
  {
    title: 'AI Tools & Subscriptions',
    icon: 'AI',
    items: [
      { name: 'Boodle AI', blurb: 'Rozana ke kaamon ke liye AI tools ka suite.' },
      { name: 'ChatGPT Learning Guides', blurb: 'ChatGPT seekhne aur master karne ki complete guides.' },
      { name: 'Craft.do', blurb: 'Notes aur docs ke liye premium workspace guide.' },
      { name: 'HMA VPN', blurb: 'VPN service access ka complete method.' },
      { name: 'Avira VPN', blurb: 'Secure browsing ke liye VPN method.' },
      { name: 'Surfshark VPN', blurb: 'Unlimited devices ke liye VPN method.' },
      { name: 'Beautiful.ai', blurb: 'AI se professional presentations banane ki guide.' },
      { name: 'Dashlane', blurb: 'Password manager ke premium features ka method.' },
      { name: 'Consensus.app', blurb: 'Research papers se AI answers hasil karein.' },
      { name: 'TradingView Learning', blurb: 'Charts aur trading seekhne ka mukammal course.' },
      { name: 'Perplexity AI Guide', blurb: 'AI search engine ko mastery level par istemal karein.' },
      { name: 'Canva Pro Official Guide', blurb: 'Canva Pro hasil karne ka official tareeqa.' },
      { name: 'Character AI', blurb: 'AI characters se chat — complete access guide.' },
      { name: 'Dreamina AI', blurb: 'AI image aur video generation ki guide.' },
      { name: 'Gamma.app', blurb: 'AI presentations aur documents banane ki guide.' },
      { name: 'Google Gemini Advanced Guide', blurb: 'Gemini Advanced istemal karne ki mukammal guide.' },
      { name: 'Eleven Labs Guide', blurb: 'AI voice generation seekhne ki guide.' },
      { name: 'Rare Image & Video Generators', blurb: 'Mushkil se milne wale AI generators ka collection.' },
      { name: 'PCloud 500GB Guide', blurb: '500GB cloud storage hasil karne ka method.' },
      { name: 'Free .bio / .me Domain Guide', blurb: 'Free premium domains lene ka tareeqa.' },
      { name: 'All in One AI Tool', blurb: 'Ek hi jagah tamam AI tools ka pack.' },
      { name: 'Official RDP Guide', blurb: 'Remote desktop (RDP) banane ki official guide.' },
      { name: 'Amazon Prime Guide', blurb: 'Prime membership access ka method.' },
      { name: 'Netflix Guide', blurb: 'Netflix access ka asaan method.' },
      { name: 'Spotify Guide', blurb: 'Spotify premium hasil karne ka method.' },
      { name: 'Shopify Guide', blurb: 'Apni online dukaan banane ki complete guide.' },
    ],
  },
  {
    title: 'Courses & Education',
    icon: 'ED',
    items: [
      { name: 'Edu Mail Method', blurb: 'Student (.edu) email banane ka method.' },
      { name: '4000+ Courses List', blurb: '4000+ public courses ki mukammal list — har topic cover.' },
      { name: 'Unlimited Gmails Creation (Official)', blurb: 'Official tareeqe se unlimited Gmail accounts banana.' },
      { name: 'Ethical Hacking Course (Defensive)', blurb: 'Defensive security seekhne ka course.' },
      { name: 'TikTok UK/USA Account Making', blurb: 'UK/USA TikTok account banane ka method.' },
    ],
  },
  {
    title: 'Premium Apps & Softwares',
    icon: 'AP',
    items: [
      { name: 'CapCut Pro Guide', blurb: 'CapCut Pro features unlock karne ki guide.' },
      { name: 'WA-Sender Marketing Software', blurb: 'WhatsApp marketing ke liye sender software.' },
      { name: 'YouTube Watchtime Software', blurb: 'Watchtime manage karne ka software.' },
      { name: 'IDM Lifetime Access', blurb: 'Internet Download Manager lifetime method.' },
      { name: 'CamScanner Pro', blurb: 'Scanner app ke premium features ki guide.' },
    ],
  },
  {
    title: 'Social Media & Growth',
    icon: 'SM',
    items: [
      { name: 'Islamic AI Reels Bundle', blurb: 'Islamic AI reels ka ready-made bundle.' },
      { name: 'Zig / Mermaid Cartoon Bundle', blurb: 'Cartoon reels ka complete bundle.' },
      { name: 'Daily Hacks / Life Hacks Bundle', blurb: 'Rozana hacks videos ka bundle.' },
      { name: 'Satisfying Reels Bundle', blurb: 'Viral satisfying reels ka collection.' },
      { name: 'Trending Quotes Bundle', blurb: 'Trending quotes reels ka pack.' },
      { name: 'Business Tips Reels Bundle', blurb: 'Business tips content ka bundle.' },
      { name: 'Attitude Reels Bundle', blurb: 'Attitude status aur reels ka bundle.' },
      { name: 'Video Editing Pack', blurb: 'Editing assets aur resources ka pack.' },
      { name: 'Recover Hacked Facebook Account', blurb: 'Hacked FB account wapas lene ka method.' },
      { name: 'Snapscore Increasing Method', blurb: 'Snapchat score barhane ka tareeqa.' },
      { name: 'Fast AdSense Approval Script', blurb: 'Jaldi AdSense approval ka method.' },
      { name: 'Bot, APK & Website Making', blurb: 'Bots, apps aur websites banana seekhein.' },
      { name: '200+ Website Source Code', blurb: '200+ ready-made website source codes.' },
    ],
  },
];

export const CATALOG_COUNT = CATALOG.reduce((n, c) => n + c.items.length, 0);
