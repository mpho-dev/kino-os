import {
  BluetoothDevice,
  CommerceOffer,
  MusicTrack,
  OSState,
  SponsoredAdCard,
  VideoClip,
  WifiNetwork,
} from '../types/os';

export interface GalleryPhoto {
  id: string;
  label: string;
  url: string;
  alt: string;
}

export const POCKET_GALLERY: GalleryPhoto[] = [
  {
    id: 'gal-proto',
    label: 'Hardware sketches',
    url: '/src/assets/images/phone_sketch_photo_1796341431814.jpg',
    alt: 'Matte feature phone prototypes beside orthographic design sketches',
  },
  {
    id: 'gal-coffee',
    label: 'Morning espresso',
    url: '/src/assets/images/espresso_morning_photo_1796341430249.jpg',
    alt: 'Ceramic espresso cup beside a pocket linen notebook on a wooden cafe table',
  },
  {
    id: 'gal-ridge',
    label: 'Dawn ridge',
    url: '/src/assets/images/mountain_trail_photo_1796341432211.jpg',
    alt: 'Misty evergreen mountain ridge at early dawn',
  },
  {
    id: 'gal-switches',
    label: 'Dome switches',
    url: '/src/assets/images/hardware_switches_photo_1796341433020.jpg',
    alt: 'Precision matte dark gray tactile dome switches arranged on an aluminum tray',
  },
];

export const MUSIC_LIBRARY: MusicTrack[] = [
  {
    id: 'trk-cobble',
    title: 'Dusk Cobblestones',
    artist: 'Nora Lind',
    album: 'Pocket Rain',
    durationSec: 164,
    coverUrl: '/src/assets/images/album_lofi_rain_1796361515958.jpg',
    chords: [
      [220.0, 261.63, 329.63, 392.0], // Am7
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [196.0, 246.94, 293.66, 392.0], // G6
      [164.81, 196.0, 246.94, 293.66], // Em7
    ],
    tempoMs: 1900,
  },
  {
    id: 'trk-skylight',
    title: 'Travertine Noon',
    artist: 'Soren & Kael',
    album: 'Quiet Concrete',
    durationSec: 192,
    coverUrl: '/src/assets/images/album_nordic_synth_1796361516311.jpg',
    chords: [
      [261.63, 329.63, 392.0, 493.88], // Cmaj7
      [293.66, 349.23, 440.0, 523.25], // Dm7
      [220.0, 261.63, 329.63, 392.0], // Am7
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
    ],
    tempoMs: 1650,
  },
  {
    id: 'trk-ridge',
    title: 'Cedar Mist',
    artist: 'Hana Mori',
    album: 'North Trail',
    durationSec: 148,
    coverUrl: '/src/assets/images/mountain_trail_photo_1796341432211.jpg',
    chords: [
      [196.0, 246.94, 293.66, 369.99], // Gmaj7
      [164.81, 196.0, 246.94, 329.63], // Em7
      [130.81, 196.0, 246.94, 329.63], // Cmaj7
      [146.83, 220.0, 293.66, 369.99], // D6
    ],
    tempoMs: 2100,
  },
];

export const VIDEO_LIBRARY: VideoClip[] = [
  {
    id: 'vid-tram',
    title: 'Golden Hour Tram Line 21',
    creator: 'Zurich Field Notes',
    durationSec: 42,
    posterUrl: '/src/assets/images/video_city_tram_1796361515775.jpg',
    caption: 'Slow commuter reel filmed along the oak boulevard at sunset.',
    palette: ['#D9A05B', '#4A6358', '#1C2421'],
    chords: [
      [261.63, 329.63, 392.0],
      [220.0, 261.63, 329.63],
      [174.61, 220.0, 261.63],
      [196.0, 246.94, 293.66],
    ],
  },
  {
    id: 'vid-dawn',
    title: 'Cascade Ridge Timelapse',
    creator: 'North Pacific Reels',
    durationSec: 36,
    posterUrl: '/src/assets/images/mountain_trail_photo_1796341432211.jpg',
    caption: 'Low cloud inversion clearing over evergreens just after sunrise.',
    palette: ['#7CA2B8', '#335249', '#121C1A'],
    chords: [
      [196.0, 293.66, 392.0],
      [164.81, 246.94, 329.63],
      [174.61, 261.63, 349.23],
      [146.83, 220.0, 293.66],
    ],
  },
];

export const BROWSER_BOOKMARKS = [
  {
    id: 'bm-news',
    label: 'Top tech & science headlines today',
    domain: 'news.digest',
    query: 'Top technology and science headlines today summarized concisely',
  },
  {
    id: 'bm-minimal',
    label: 'Feature phone minimalism guide',
    domain: 'calmtech.org',
    query: 'Why minimalist feature phones and dumbphones are growing in popularity',
  },
  {
    id: 'bm-weather',
    label: 'Global weather & climate brief',
    domain: 'weather.brief',
    query: 'Current weather forecast for San Francisco and London today',
  },
  {
    id: 'bm-wiki',
    label: 'On this day in history',
    domain: 'wikipedia.org',
    query: 'Notable historical events that happened on December 3',
  },
];

export const SIMULATED_WIFI_NETWORKS: WifiNetwork[] = [
  { id: 'wifi-studio', ssid: 'Studio_5G', strength: 3, secured: true },
  { id: 'wifi-cafe', ssid: 'Sightglass_Guest', strength: 2, secured: false },
  { id: 'wifi-mesh', ssid: 'Kino_Mesh_6E', strength: 3, secured: true },
];

export const SIMULATED_BLUETOOTH_DEVICES: BluetoothDevice[] = [
  { id: 'bt-buds', name: 'Kino Pocket Earbuds', kind: 'Audio', battery: 84 },
  { id: 'bt-bone', name: 'OpenRun Pro Audio', kind: 'Audio', battery: 68 },
  { id: 'bt-car', name: 'Civic Hands-Free', kind: 'Car' },
];

export const COMMERCE_CATALOG: CommerceOffer[] = [
  {
    id: 'com-pizza-local',
    provider: 'Local Kitchen',
    category: 'Food',
    title: 'Wood-Fired Margherita Pizza',
    subtitle: '12" sourdough · 1.1 km away',
    price: 11.5,
    currency: '$',
    etaMinutes: 19,
    rating: '4.9',
    keywords: ['pizza', 'margherita', 'dinner', 'food', 'italian'],
  },
  {
    id: 'com-pizza-ue',
    provider: 'Uber Eats',
    category: 'Food',
    title: 'Pepperoni & Basil Pizza',
    subtitle: 'Napoli Corner · Free delivery',
    price: 14.2,
    currency: '$',
    etaMinutes: 26,
    rating: '4.7',
    keywords: ['pizza', 'pepperoni', 'dinner', 'food', 'uber'],
  },
  {
    id: 'com-pizza-mrd',
    provider: 'Mr D',
    category: 'Food',
    title: 'Two-Slice Pizza & Soda Combo',
    subtitle: 'Corner Slice · Express courier',
    price: 9.8,
    currency: '$',
    etaMinutes: 22,
    rating: '4.6',
    keywords: ['pizza', 'lunch', 'combo', 'food', 'cheap'],
  },
  {
    id: 'com-groceries-60',
    provider: 'Sixty60',
    category: 'Groceries',
    title: 'Fresh Pizza Dough & Mozzarella Kit',
    subtitle: 'Groceries · 4 items in basket',
    price: 8.4,
    currency: '$',
    etaMinutes: 35,
    rating: '4.8',
    keywords: ['pizza', 'groceries', 'dough', 'milk', 'bread', 'cooking'],
  },
  {
    id: 'com-groceries-coffee',
    provider: 'Sixty60',
    category: 'Groceries',
    title: 'Whole Bean Espresso & Oat Milk',
    subtitle: 'Daily staples · Cold-chain courier',
    price: 10.9,
    currency: '$',
    etaMinutes: 28,
    rating: '4.8',
    keywords: ['coffee', 'espresso', 'milk', 'groceries', 'breakfast'],
  },
  {
    id: 'com-ride-bolt',
    provider: 'Bolt',
    category: 'Rides',
    title: 'Bolt Economy to Sightglass',
    subtitle: 'Nearest driver · 4.9★ hatchback',
    price: 6.4,
    currency: '$',
    etaMinutes: 4,
    rating: '4.9',
    keywords: ['ride', 'taxi', 'car', 'airport', 'sightglass', 'commute'],
  },
  {
    id: 'com-ride-ue',
    provider: 'Uber Eats',
    category: 'Food',
    title: 'Matcha & Almond Croissant',
    subtitle: 'Sightglass Roasters · Ready fast',
    price: 7.9,
    currency: '$',
    etaMinutes: 15,
    rating: '4.8',
    keywords: ['coffee', 'breakfast', 'bakery', 'croissant', 'food'],
  },
];

export const STANDARDIZED_FEED_AD: SponsoredAdCard = {
  id: 'ad-schema-1',
  advertiser: 'Local Kitchen',
  headline: '20% off stone-oven sourdough pizza tonight',
  body: 'Rendered natively via OS Ad Schema — zero tracking scripts or video pop-ups.',
  ctaLabel: 'View in Commerce',
  targetQuery: 'pizza',
};

export const INITIAL_OS_STATE: OSState = {
  threads: [
    {
      id: 'thread-maya',
      contact: 'Maya Lin',
      initials: 'ML',
      role: 'Product Design',
      channel: 'WhatsApp',
      unread: true,
      messages: [
        {
          id: 'm1',
          sender: 'them',
          text: 'Still on for coffee at 4:00? Brought the v4 keypad sketches.',
          imageUrl: '/src/assets/images/phone_sketch_photo_1796341431814.jpg',
          imageAlt: 'Matte feature phone prototypes beside design sketches',
          time: '14:52',
        },
        {
          id: 'm1-voice',
          sender: 'them',
          audio: {
            durationSec: 8,
            label: 'Voice note',
            transcript:
              'Hey! Let me know if you want me to bring the cobalt anodized shell sample too.',
            waveform: [
              0.3, 0.7, 0.55, 0.9, 0.6, 0.8, 0.4, 0.75, 0.5, 0.35, 0.65, 0.45,
            ],
          },
          time: '14:53',
        },
        {
          id: 'm2',
          sender: 'me',
          text: 'Yes, wrapping up one review now. Bring the cobalt sample!',
          time: '14:58',
          via: 'voice',
        },
      ],
    },
    {
      id: 'thread-daniel',
      contact: 'Daniel Okafor',
      initials: 'DO',
      role: 'Hardware Lead',
      channel: 'Telegram',
      unread: true,
      messages: [
        {
          id: 'm3',
          sender: 'them',
          text: 'Faceted D-pad dome switches arrived. Tactile snap is spot on.',
          imageUrl: '/src/assets/images/hardware_switches_photo_1796341433020.jpg',
          imageAlt: 'Precision matte dark tactile switches on aluminum tray',
          time: '13:15',
        },
      ],
    },
    {
      id: 'thread-sam',
      contact: 'Samira Chen',
      initials: 'SC',
      role: 'Security & Privacy',
      channel: 'Signal',
      unread: false,
      messages: [
        {
          id: 'm5',
          sender: 'them',
          audio: {
            durationSec: 6,
            label: 'Encrypted voice',
            transcript:
              'Verified the local key sync on the Signal bridge. Everything is clean.',
            waveform: [
              0.4, 0.65, 0.85, 0.5, 0.7, 0.95, 0.6, 0.4, 0.55, 0.35, 0.5, 0.3,
            ],
          },
          time: '12:20',
        },
      ],
    },
    {
      id: 'thread-priya',
      contact: 'Priya Nair',
      initials: 'PN',
      role: 'Operations',
      channel: 'SMS',
      unread: false,
      messages: [
        {
          id: 'm4',
          sender: 'them',
          text: 'Can you move the taxi and lunch receipts into the Receipts folder before Friday?',
          time: '11:40',
        },
      ],
    },
  ],
  posts: [
    {
      id: 'post-rd-1',
      platform: 'Reddit',
      subreddit: 'r/dumbphones',
      author: 'u/kestrel_hw',
      handle: 'r/dumbphones',
      time: '18m ago',
      topic: 'Hardware',
      title: 'Why a headless OS + local 2B agent makes $200 phones feel flagship-fast',
      content:
        'Stripping heavy app UIs and rendering JSON payloads natively cut standby RAM in half and gave me 3 days of battery.',
      imageUrl: '/src/assets/images/phone_sketch_photo_1796341431814.jpg',
      imageAlt: 'Matte feature phone prototypes beside design sketches',
      likes: 284,
      commentsCount: 41,
      liked: false,
      agentScore: 98,
      agentReason: 'Matches your hardware & OS focus',
    },
    {
      id: 'post-x-1',
      platform: 'X',
      author: 'Amina Diallo',
      handle: '@aminadiallo_dev',
      time: '24m ago',
      topic: 'Engineering',
      content:
        'Tested a quantized 2B model on a 6GB Snapdragon 730G phone today — JSON tool routing settled in 0.9s with zero cloud fees.',
      likes: 112,
      commentsCount: 14,
      liked: false,
      agentScore: 95,
      agentReason: 'High signal · On-device AI benchmark',
    },
    {
      id: 'post-fb-1',
      platform: 'Facebook',
      groupName: 'Morning Rituals',
      author: 'Hannah Brooks',
      handle: 'Facebook · Friends',
      time: '32m ago',
      topic: 'Friends',
      content:
        'Slow morning espresso and paper notes before opening the laptop. Loving the calm reader view on Kino.',
      imageUrl: '/src/assets/images/espresso_morning_photo_1796341430249.jpg',
      imageAlt: 'Ceramic espresso cup beside a linen notebook on an oak table',
      likes: 24,
      commentsCount: 6,
      liked: false,
      agentScore: 86,
      agentReason: 'Close friend update',
    },
    {
      id: 'post-li-1',
      platform: 'LinkedIn',
      author: 'Thabo Mokoena',
      handle: 'Telco Strategy · Johannesburg',
      time: '1h ago',
      topic: 'Markets',
      content:
        '4G migration across regional markets does not need heavier apps—it needs data-efficient, voice-first interfaces that run smoothly on sub-$200 handsets.',
      likes: 78,
      commentsCount: 11,
      liked: false,
      agentScore: 91,
      agentReason: 'Relevant · Regional telco & OEM insight',
    },
    {
      id: 'post-rd-2',
      platform: 'Reddit',
      subreddit: 'r/hiking',
      author: 'u/northridge_ks',
      handle: 'r/hiking',
      time: '2h ago',
      topic: 'Trail Report',
      title: 'Dawn mist clearing above the north evergreen ridge [Field Audio]',
      content:
        'Recorded an 11-second audio trail note so I did not have to type with cold hands.',
      imageUrl: '/src/assets/images/mountain_trail_photo_1796341432211.jpg',
      imageAlt: 'Misty evergreen mountain ridge at early dawn',
      audio: {
        durationSec: 11,
        label: 'Audio post',
        transcript:
          'Morning fog over the north ridge. Pocket voice posting keeps me present on the trail.',
        waveform: [
          0.25, 0.5, 0.7, 0.85, 0.6, 0.9, 0.75, 0.5, 0.65, 0.8, 0.45, 0.3,
        ],
      },
      likes: 163,
      commentsCount: 19,
      liked: true,
      agentScore: 79,
      agentReason: 'Saved interest · Field audio',
    },
    {
      id: 'post-fb-2',
      platform: 'Facebook',
      groupName: 'Accessible Design Collective',
      author: 'Elena Morales',
      handle: 'Facebook · Group',
      time: '4h ago',
      topic: 'Accessibility',
      content:
        'System-wide high contrast, large text, and mono audio work instantly across every service when the OS controls rendering.',
      likes: 37,
      commentsCount: 9,
      liked: false,
      agentScore: 88,
      agentReason: 'Relevant · Accessibility architecture',
    },
  ],
  commerceOrders: [],
  events: [
    {
      id: 'evt-coffee',
      title: 'Coffee Sync with Maya',
      date: 'Today',
      time: '16:00',
      durationMinutes: 45,
      location: 'Sightglass Roasters',
      notes: 'Review matte shell tolerances and cobalt accent.',
    },
    {
      id: 'evt-standup',
      title: 'Firmware Battery Check',
      date: 'Today',
      time: '17:30',
      durationMinutes: 30,
      location: 'Lab Room B',
      notes: 'Measure standby drain with Bluetooth and Wi-Fi active.',
    },
    {
      id: 'evt-studio',
      title: 'Weekly Design Critique',
      date: 'Tomorrow',
      time: '10:00',
      durationMinutes: 60,
      location: 'Studio North',
      notes: 'Walk through unified Facebook/Reddit reader and Browser.',
    },
  ],
  files: [
    {
      id: 'file-taxi',
      name: 'airport-taxi-receipt.txt',
      folder: 'Documents',
      sizeLabel: '1.2 KB',
      updatedAt: 'Today',
      content: 'Airport Express Taxi — $38.50 — Paid Nov 30. Needs expense filing.',
    },
    {
      id: 'file-lunch',
      name: 'team-lunch-receipt.txt',
      folder: 'Documents',
      sizeLabel: '1.8 KB',
      updatedAt: 'Yesterday',
      content: 'Noodle Bar Team Lunch — $64.20 — 4 attendees. Project kickoff meal.',
    },
    {
      id: 'file-spec',
      name: 'kino-display-spec.md',
      folder: 'Documents',
      sizeLabel: '4.1 KB',
      updatedAt: 'Dec 01',
      content:
        '2.8-inch matte IPS panel. 480x640 resolution. High-contrast Material 3 surface tokens for direct sunlight readability.',
    },
    {
      id: 'file-agenda',
      name: 'old-q3-agenda.md',
      folder: 'Notes',
      sizeLabel: '2.4 KB',
      updatedAt: 'Nov 12',
      content: 'Q3 hardware review checklist. Completed and ready to archive.',
    },
    {
      id: 'file-hotel',
      name: 'tokyo-hotel-receipt.txt',
      folder: 'Receipts',
      sizeLabel: '2.0 KB',
      updatedAt: 'Nov 19',
      content: 'Shibuya Business Inn — 3 nights — Approved expense.',
    },
  ],
  settings: {
    formFactor: 'touch',
    useServiceTokens: true,
    feedSortMode: 'agent',
    themeMode: 'timer',
    darkStartTime: '19:00',
    darkEndTime: '07:00',
    accent: 'pine',
    surfaceStyle: 'tonal',
    textSize: 'standard',
    highContrast: false,
    screenReader: false,
    monoAudio: false,
    reducedMotion: false,
    inputMode: 'voice',
    voiceReadback: false,
    keyClicks: true,
    wifiEnabled: true,
    connectedWifiId: 'wifi-studio',
    bluetoothEnabled: true,
    connectedBluetoothId: 'bt-buds',
  },
};

export interface PresetWorkflow {
  id: string;
  title: string;
  appsLabel: string;
  prompt: string;
}

export const PRESET_WORKFLOWS: PresetWorkflow[] = [
  {
    id: 'wf-commerce',
    title: 'Compare pizza & message Maya',
    appsLabel: 'Commerce · WhatsApp · Calendar',
    prompt:
      'Search Commerce for pizza sorted by fastest ETA, send Maya a WhatsApp message saying dinner is sorted for 16:30, and move Coffee Sync today to 16:30.',
  },
  {
    id: 'wf-feed-web',
    title: 'Rank feed & post to Reddit',
    appsLabel: 'Feed Hub · Reddit · Comms',
    prompt:
      'Sort my Feed Hub by Local AI priority, post to Reddit in r/dumbphones about testing headless JSON hubs on a 6GB phone, and text Daniel on Telegram that the demo is live.',
  },
  {
    id: 'wf-receipts',
    title: 'Organize receipts & play music',
    appsLabel: 'Files · SMS · Media',
    prompt:
      'Move all receipt files from Documents into Receipts, send Priya an SMS that receipts are sorted, and start playing Dusk Cobblestones in Music.',
  },
  {
    id: 'wf-theme-access',
    title: 'Outdoor AMOLED high-contrast',
    appsLabel: 'Settings · Accessibility',
    prompt:
      'Switch to the budget AMOLED touch shell, set theme accent to cobalt, enable high contrast mode, and set text size to large.',
  },
];
