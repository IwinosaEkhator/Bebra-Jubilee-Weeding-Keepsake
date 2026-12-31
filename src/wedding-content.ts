// Curated from the original wedding collection; source filenames and Drive links
// are recorded in .curation/selection.json.
export const photos: Record<string, string | null> = {
  heroOne: '/photos/TBS_7503.webp', heroTwo: '/photos/TBS_6924.webp', heroThree: '/photos/TBS_7649.webp',
  storyOne: '/photos/2D6A0453.webp', storyTwo: '/photos/TBS_6951.webp',
  before: '/photos/TBS_6826.webp', beforeDetail: '/photos/TBS_6740.webp',
  covenant: '/photos/TBS_7093.webp', covenantPrayer: '/photos/TBS_7142.webp', covenantRings: '/photos/2D6A9958.webp',
  togetherOne: '/photos/TBS_6927.webp', togetherTwo: '/photos/TBS_6921.webp',
  joyOne: '/photos/TBS_7695.webp', joyTwo: '/photos/2D6A0308.webp', joyThree: '/photos/TBS_7789.webp',
  joyFour: '/photos/2D6A0641.webp', joyFive: '/photos/TBS_7875.webp',
  between: '/photos/TBS_7153.webp', betweenDetail: '/photos/TBS_7022.webp', betweenQuiet: '/photos/TBS_7683.webp',
  closing: '/photos/TBS_6968.webp',
  signing: '/photos/TBS_7202.webp', blessing: '/photos/TBS_7248.webp',
  peopleOne: '/photos/TBS_7409.webp', peopleTwo: '/photos/TBS_7557.webp', peopleThree: '/photos/TBS_7962.webp',
};

export const storyChapters = {
  joy: {
    label: 'Chapter IV — The Celebration',
    title: 'Oh, What a Joy!',
    description: 'What a beautiful thing it is to celebrate love.',
    photographs: [
      { key: 'joyOne', caption: 'The dancing / 01' },
      { key: 'joyTwo', caption: 'A room full of joy / 02' },
      { key: 'joyThree', caption: 'Laughter / 03' },
      { key: 'joyFour', caption: 'The celebration / 04' },
      { key: 'joyFive', caption: 'Together in joy / 05' },
    ],
  },
  between: {
    label: 'Chapter V — The Little Moments',
    title: 'In Between It All.',
    opening: 'Sometimes, the most beautiful memories are the ones we never planned.',
    middle: 'The laughter. The quiet glances. The little things.',
    ending: 'Nothing too little to remember.',
    photographs: [
      { key: 'between', caption: 'The moments we keep / 01' },
      { key: 'betweenDetail', caption: 'The little details / 02' },
      { key: 'betweenQuiet', caption: 'A quiet glance / 03' },
    ],
  },
} as const;

export type GalleryItem = { src: string | null; alt: string; label: string; key: string };
const archive = [
  ['TBS_6735', 'Getting ready', 'Jubilee preparing for the day'],
  ['TBS_6826', 'Before forever', 'Jubilee with a loved one before the ceremony'],
  ['TBS_6877', 'The groom and his people', 'Bebra with companions outdoors'],
  ['TBS_7089', 'The veil', 'A moment during the wedding ceremony'],
  ['TBS_7117', 'The promise', 'Bebra and Jubilee speaking during the ceremony'],
  ['TBS_7202', 'Making it official', 'The couple signing the wedding register'],
  ['TBS_7248', 'A blessing', 'Family blessing the couple'],
  ['TBS_6924', 'Close to you', 'Bebra and Jubilee together outdoors'],
  ['TBS_6951', 'A quiet glance', 'Bebra and Jubilee sharing a quiet moment'],
  ['TBS_6981', 'Out in the garden', 'The couple in the garden'],
  ['2D6A0453', 'A little moment', 'The couple sharing an intimate moment'],
  ['2D6A0547', 'Hand in hand', 'The couple walking together'],
  ['TBS_7503', 'Dressed in purple', 'Bebra and Jubilee in traditional attire'],
  ['TBS_7649', 'Just us', 'An intimate portrait in traditional attire'],
  ['TBS_7683', 'Held close', 'The couple embracing'],
  ['TBS_7409', 'The little ones', 'Children with the wedding party'],
  ['TBS_7557', 'With her people', 'Jubilee with friends in coordinated attire'],
  ['TBS_7962', 'Everyone together', 'A group of wedding guests celebrating'],
  ['TBS_8123', 'An embrace', 'Jubilee embracing a loved one'],
  ['TBS_7695', 'A joyful entrance', 'The couple surrounded by celebration'],
  ['TBS_7738', 'In the middle of it', 'Bebra dancing among guests'],
  ['TBS_7789', 'The dance floor', 'Bebra celebrating with guests'],
  ['2D6A0308', 'A room full of joy', 'Guests dancing at the celebration'],
  ['TBS_7875', 'Something sweet', 'The couple at the wedding cake'],
  ['2D6A0250', 'The wedding cake', 'A cake decorated for the celebration'],
] as const;

export const gallery: GalleryItem[] = archive.map(([key, label, alt]) => ({
  key,
  src: `/photos/${key}.webp`,
  alt,
  label,
}));

// A small companion spread from the same approved Drive collection. Keep the
// original 25-print horizontal sequence intact and share its photograph viewer.
export const moreMemories: GalleryItem[] = [
  { key: 'TBS_6970', src: '/photos/TBS_6970.webp', label: 'Under the veil', alt: 'Black and white portrait of Bebra and Jubilee beneath the veil' },
  { key: 'TBS_7340', src: '/photos/TBS_7340.webp', label: 'A moment of prayer', alt: 'Bebra and Jubilee kneeling for prayer during the ceremony' },
  { key: 'TBS_7479', src: '/photos/TBS_7479.webp', label: 'Bebra, in purple', alt: 'Bebra smiling in purple traditional attire' },
  { key: 'TBS_7583', src: '/photos/TBS_7583.webp', label: 'Jubilee, in purple', alt: 'Jubilee in her purple traditional attire' },
];

// Keep the editorial rail curated at 25 prints. The shared viewer also contains
// the chapter photographs which were previously outside the archive.
const chapterOnly = [
  ['beforeDetail', 'The little details', 'Wedding flowers and shoes'],
  ['covenant', 'The covenant', 'Bebra speaking to Jubilee during the ceremony'],
  ['covenantPrayer', 'The wedding ceremony', 'The couple with the officiant during the ceremony'],
  ['covenantRings', 'The exchange of rings', 'The exchange of wedding rings'],
  ['togetherOne', 'Better together', 'A close portrait of Bebra and Jubilee'],
  ['togetherTwo', 'In the garden', 'Bebra and Jubilee together in the garden'],
  ['joyFour', 'The celebration', 'A moment from the wedding celebration'],
  ['between', 'The moments we keep', 'A warm embrace at the wedding'],
  ['betweenDetail', 'A little detail', 'A close wedding detail'],
] as const;

export const viewerGallery: GalleryItem[] = [...gallery, ...moreMemories];
for (const [key, label, alt] of chapterOnly) {
  const src = photos[key];
  if (src && !viewerGallery.some((item) => item.src === src)) {
    viewerGallery.push({ key, src, alt, label });
  }
}

// Chapter aliases and archive file identifiers both resolve to one canonical image.
export function getViewerIndex(key: string): number {
  const src = photos[key];
  return viewerGallery.findIndex((item) => item.key === key || (!!src && item.src === src));
}
