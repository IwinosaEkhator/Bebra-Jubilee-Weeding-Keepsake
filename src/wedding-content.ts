// Add the couple's photographs under public/photos when they are ready.
// Each slot retains its labelled colour study until a real image is assigned.
export const photos: Record<string, string | null> = {
  heroOne: null, heroTwo: null, heroThree: null,
  storyOne: null, storyTwo: null,
  before: null, covenant: null, togetherOne: null, togetherTwo: null,
  joyOne: null, joyTwo: null, joyThree: null, between: null, closing: null,
  joyFour: null, joyFive: null, betweenDetail: null, betweenQuiet: null,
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
export const gallery: GalleryItem[] = [
  { key: 'before', src: photos.before, alt: 'A moment before the wedding', label: 'Anticipation' },
  { key: 'covenant', src: photos.covenant, alt: 'The wedding covenant', label: 'The Covenant' },
  { key: 'togetherOne', src: photos.togetherOne, alt: 'Bebra and Jubilee together', label: 'Together' },
  { key: 'joyOne', src: photos.joyOne, alt: 'The wedding celebration', label: 'Celebration' },
  { key: 'between', src: photos.between, alt: 'A candid moment worth remembering', label: 'Joy' },
];
