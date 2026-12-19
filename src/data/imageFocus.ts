/**
 * Where the animal sits in each pet photo, as [x%, y%] of the photo (its head where it shows).
 * Every frame on the site crops photos around this point instead of the photo's centre,
 * so a cat standing at the left edge of a wide photo stays in a narrow or round frame.
 * Photos not listed fall back to DEFAULT_FOCUS.
 */
export const DEFAULT_FOCUS: [number, number] = [50, 35];

export const PET_IMAGE_FOCUS: Record<string, [number, number]> = {
  abyssinian: [40, 35],
  'african-grey': [35, 35],
  'american-shorthair': [60, 40],
  'australian-shepherd': [35, 45],
  'backyard-chicken': [45, 55],
  'ball-python': [55, 50],
  beagle: [50, 30],
  'bearded-dragon': [50, 50],
  'bengal-cat': [35, 40],
  birman: [45, 45],
  'blue-tongued-skink': [35, 50],
  'border-collie': [35, 40],
  boxer: [50, 50],
  'british-shorthair': [55, 45],
  budgerigar: [50, 35],
  'budgie-cockatiel': [50, 35],
  'burmese-cat': [60, 60],
  canary: [50, 50],
  'cavalier-king-charles': [45, 60],
  'cherry-shrimp': [45, 50],
  chihuahua: [40, 45],
  chinchilla: [60, 40],
  'cocker-spaniel': [65, 40],
  'companion-small-dog': [75, 45],
  'corn-snake': [50, 45],
  corydoras: [65, 50],
  'crested-gecko': [50, 45],
  dachshund: [45, 40],
  dalmatian: [45, 30],
  degu: [40, 45],
  'devon-rex': [40, 30],
  doberman: [40, 30],
  'dwarf-hamster': [40, 55],
  'exotic-shorthair': [55, 45],
  'fancy-goldfish': [35, 45],
  'fancy-mouse': [35, 55],
  'fancy-pigeon': [60, 40],
  'fancy-rat': [40, 50],
  ferret: [60, 45],
  'fluffy-indoor-cat': [65, 35],
  'french-bulldog': [35, 35],
  'freshwater-angelfish': [55, 45],
  gerbil: [50, 30],
  'german-shepherd': [65, 40],
  'golden-retriever': [50, 25],
  'great-dane': [30, 25],
  'green-cheeked-conure': [65, 55],
  'guinea-pig': [55, 55],
  guppy: [40, 45],
  'hermanns-tortoise': [45, 45],
  'himalayan-cat': [60, 45],
  'holland-lop': [50, 40],
  'house-rabbit': [50, 40],
  'indian-ringneck': [45, 40],
  'indian-spitz': [65, 30],
  'indie-cat': [20, 40],
  'indie-dog': [20, 40],
  'jack-russell': [55, 45],
  koi: [50, 40],
  'labrador-retriever': [55, 35],
  'land-hermit-crab': [50, 40],
  'leopard-gecko': [40, 45],
  'lhasa-apso': [40, 55],
  'lionhead-rabbit': [50, 40],
  'lovebird-pair': [45, 45],
  'maine-coon': [50, 45],
  maltese: [45, 40],
  'miniature-schnauzer': [50, 35],
  'mudhol-hound': [35, 40],
  'neon-tetra': [55, 50],
  'norwegian-forest-cat': [35, 30],
  'oscar-fish': [55, 50],
  'pacific-parrotlet': [50, 45],
  'pembroke-corgi': [35, 35],
  'persian-cat': [40, 35],
  'planted-betta-aquascape': [50, 45],
  platy: [50, 50],
  'pomeranian-spitz': [60, 45],
  pug: [50, 45],
  'pygmy-hedgehog': [60, 55],
  rajapalayam: [75, 25],
  rottweiler: [55, 35],
  'russian-blue': [35, 40],
  'russian-tortoise': [40, 55],
  'saint-bernard': [70, 25],
  samoyed: [35, 40],
  'scottish-fold': [50, 50],
  'shiba-inu': [45, 35],
  'siamese-cat': [60, 45],
  'siberian-husky': [65, 45],
  'society-finch': [55, 45],
  'sphynx-cat': [55, 45],
  'sugar-glider': [65, 45],
  'sun-conure': [60, 35],
  'syrian-hamster': [55, 50],
  'toy-poodle': [55, 60],
  'turkish-angora': [70, 25],
  'whites-tree-frog': [40, 50],
  'yorkshire-terrier': [50, 45],
  'zebra-finch': [70, 50],
};

/** The focus point for a pet photo URL such as /images/pets/indie-cat.jpg. */
export function petImageFocus(src: string): [number, number] {
  const id = /\/images\/pets\/([a-z0-9-]+)\.jpg/.exec(src)?.[1];
  return (id && PET_IMAGE_FOCUS[id]) || DEFAULT_FOCUS;
}

/**
 * Add one style rule per pet photo so every <img> of it, in any frame on the site,
 * crops around the animal. !important beats the generic centre crops in the CSS.
 */
export function installPetImageFocus() {
  if (typeof document === 'undefined' || document.getElementById('pet-image-focus')) return;
  const css = Object.entries(PET_IMAGE_FOCUS)
    .map(([id, [x, y]]) => `img[src$="/images/pets/${id}.jpg"]{object-position:${x}% ${y}% !important}`)
    .join('\n');
  const style = document.createElement('style');
  style.id = 'pet-image-focus';
  style.textContent = css;
  document.head.appendChild(style);
}
