// Sigma Pack — the full "What's Included" catalog.
// One product (Lifetime Access, Rs 1,000 one-time) unlocks a private Telegram
// channel carrying all of these tools, guides, courses and bundles.
// Blurbs are short original descriptions written for Sigma Pack.
// `domain` = the product's official site, used only to show its real app icon
// (via Google's favicon service) in the catalog tile, poster-style.

export interface CatalogItem {
  name: string;
  blurb: string;
  domain?: string;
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
      { name: 'Boodle AI', blurb: 'A suite of AI tools for everyday tasks.', domain: 'boodle.ai' },
      { name: 'ChatGPT Learning Guides', blurb: 'Complete guides to learn and master ChatGPT.', domain: 'chatgpt.com' },
      { name: 'Craft.do', blurb: 'Premium workspace guide for notes and docs.', domain: 'craft.do' },
      { name: 'HMA VPN', blurb: 'Complete method to access the VPN service.', domain: 'hidemyass.com' },
      { name: 'Avira VPN', blurb: 'VPN method for secure browsing.', domain: 'avira.com' },
      { name: 'Surfshark VPN', blurb: 'VPN method for unlimited devices.', domain: 'surfshark.com' },
      { name: 'Beautiful.ai', blurb: 'Guide to create professional presentations with AI.', domain: 'beautiful.ai' },
      { name: 'Dashlane', blurb: 'Method to unlock the premium features of the password manager.', domain: 'dashlane.com' },
      { name: 'Consensus.app', blurb: 'Get AI answers from research papers.', domain: 'consensus.app' },
      { name: 'TradingView Learning', blurb: 'Complete course to learn charts and trading.', domain: 'tradingview.com' },
      { name: 'Perplexity AI Guide', blurb: 'Use the AI search engine like a pro.', domain: 'perplexity.ai' },
      { name: 'Canva Pro Official Guide', blurb: 'The official way to get Canva Pro.', domain: 'canva.com' },
      { name: 'Character AI', blurb: 'Chat with AI characters — complete access guide.', domain: 'character.ai' },
      { name: 'Dreamina AI', blurb: 'Guide to AI image and video generation.', domain: 'dreamina.capcut.com' },
      { name: 'Gamma.app', blurb: 'Guide to create AI presentations and documents.', domain: 'gamma.app' },
      { name: 'Google Gemini Advanced Guide', blurb: 'Complete guide to using Gemini Advanced.', domain: 'gemini.google.com' },
      { name: 'Eleven Labs Guide', blurb: 'Guide to learn AI voice generation.', domain: 'elevenlabs.io' },
      { name: 'Rare Image & Video Generators', blurb: 'A collection of hard-to-find AI generators.' },
      { name: 'PCloud 500GB Guide', blurb: 'Method to get 500GB of cloud storage.', domain: 'pcloud.com' },
      { name: 'Free .bio / .me Domain Guide', blurb: 'How to get free premium domains.' },
      { name: 'All in One AI Tool', blurb: 'A pack of all AI tools in one place.' },
      { name: 'Official RDP Guide', blurb: 'Official guide to setting up a remote desktop (RDP).' },
      { name: 'Amazon Prime Guide', blurb: 'Method to access Prime membership.', domain: 'primevideo.com' },
      { name: 'Netflix Guide', blurb: 'Easy method to access Netflix.', domain: 'netflix.com' },
      { name: 'Spotify Guide', blurb: 'Method to get Spotify Premium.', domain: 'spotify.com' },
      { name: 'Shopify Guide', blurb: 'Complete guide to build your own online store.', domain: 'shopify.com' },
    ],
  },
  {
    title: 'Courses & Education',
    icon: 'ED',
    items: [
      { name: 'Edu Mail Method', blurb: 'Method to create a student (.edu) email.' },
      { name: '4000+ Courses List', blurb: 'Complete list of 4000+ public courses — every topic covered.' },
      { name: 'Unlimited Gmails Creation (Official)', blurb: 'Create unlimited Gmail accounts the official way.', domain: 'mail.google.com' },
      { name: 'Ethical Hacking Course (Defensive)', blurb: 'Course to learn defensive security.' },
      { name: 'TikTok UK/USA Account Making', blurb: 'Method to create UK/USA TikTok accounts.', domain: 'tiktok.com' },
    ],
  },
  {
    title: 'Premium Apps & Softwares',
    icon: 'AP',
    items: [
      { name: 'CapCut Pro Guide', blurb: 'Guide to unlock CapCut Pro features.', domain: 'capcut.com' },
      { name: 'WA-Sender Marketing Software', blurb: 'Sender software for WhatsApp marketing.', domain: 'whatsapp.com' },
      { name: 'YouTube Watchtime Software', blurb: 'Software to manage watch time.', domain: 'youtube.com' },
      { name: 'IDM Lifetime Access', blurb: 'Internet Download Manager lifetime method.', domain: 'internetdownloadmanager.com' },
      { name: 'CamScanner Pro', blurb: 'Guide to the premium features of the scanner app.', domain: 'camscanner.com' },
    ],
  },
  {
    title: 'Social Media & Growth',
    icon: 'SM',
    items: [
      { name: 'Islamic AI Reels Bundle', blurb: 'Ready-made bundle of Islamic AI reels.' },
      { name: 'Zig / Mermaid Cartoon Bundle', blurb: 'Complete bundle of cartoon reels.' },
      { name: 'Daily Hacks / Life Hacks Bundle', blurb: 'Bundle of everyday hacks videos.' },
      { name: 'Satisfying Reels Bundle', blurb: 'Collection of viral satisfying reels.' },
      { name: 'Trending Quotes Bundle', blurb: 'Pack of trending quotes reels.' },
      { name: 'Business Tips Reels Bundle', blurb: 'Bundle of business tips content.' },
      { name: 'Attitude Reels Bundle', blurb: 'Bundle of attitude status and reels.' },
      { name: 'Video Editing Pack', blurb: 'Pack of editing assets and resources.' },
      { name: 'Recover Hacked Facebook Account', blurb: 'Method to recover a hacked FB account.', domain: 'facebook.com' },
      { name: 'Snapscore Increasing Method', blurb: 'How to increase your Snapchat score.', domain: 'snapchat.com' },
      { name: 'Fast AdSense Approval Script', blurb: 'Method for fast AdSense approval.', domain: 'adsense.google.com' },
      { name: 'Bot, APK & Website Making', blurb: 'Learn to build bots, apps and websites.' },
      { name: '200+ Website Source Code', blurb: '200+ ready-made website source codes.', domain: 'github.com' },
    ],
  },
];

export const CATALOG_COUNT = CATALOG.reduce((n, c) => n + c.items.length, 0);
