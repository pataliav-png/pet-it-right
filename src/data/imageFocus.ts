/**
 * Where the animal's face sits in each pet photo, as [x%, y%] of the photo.
 * The photo files themselves are cropped around the face, so most points are [50, 50]:
 * the face is in the middle of every frame. A few photos with the head at the very edge
 * keep an off-centre point so the crop doesn't get too small.
 * Every frame on the site crops photos around this point instead of the photo's centre,
 * so a cat standing at the left edge of a wide photo stays in a narrow or round frame.
 * Photos not listed fall back to DEFAULT_FOCUS.
 */
export const DEFAULT_FOCUS: [number, number] = [50, 35];

export const PET_IMAGE_FOCUS: Record<string, [number, number]> = {
  abyssinian: [50, 50],
  'african-grey': [50, 50],
  'american-shorthair': [50, 50],
  'australian-shepherd': [50, 50],
  'backyard-chicken': [50, 50],
  'ball-python': [50, 50],
  beagle: [50, 50],
  'bearded-dragon': [50, 50],
  'bengal-cat': [50, 50],
  birman: [50, 50],
  'blue-tongued-skink': [50, 50],
  'border-collie': [50, 50],
  boxer: [50, 50],
  'british-shorthair': [50, 50],
  budgerigar: [50, 50],
  'budgie-cockatiel': [50, 50],
  'burmese-cat': [58, 50],
  canary: [50, 50],
  'cavalier-king-charles': [50, 50],
  'cherry-shrimp': [47, 50],
  chihuahua: [50, 50],
  chinchilla: [50, 50],
  'cocker-spaniel': [50, 50],
  'companion-small-dog': [58, 50],
  'corn-snake': [50, 50],
  corydoras: [50, 50],
  cow: [50, 50],
  'crested-gecko': [42, 50],
  dachshund: [50, 50],
  dalmatian: [50, 50],
  degu: [50, 50],
  'devon-rex': [50, 50],
  doberman: [50, 50],
  duck: [50, 50],
  'dwarf-hamster': [50, 50],
  'exotic-shorthair': [50, 50],
  'fancy-goldfish': [50, 50],
  'fancy-mouse': [50, 50],
  'fancy-pigeon': [62, 50],
  'fancy-rat': [50, 50],
  ferret: [55, 50],
  'fluffy-indoor-cat': [50, 50],
  'french-bulldog': [50, 50],
  'freshwater-angelfish': [50, 50],
  gerbil: [50, 50],
  'german-shepherd': [50, 50],
  goat: [50, 50],
  'golden-retriever': [50, 42],
  'great-dane': [50, 50],
  'green-cheeked-conure': [50, 50],
  'guinea-pig': [50, 50],
  guppy: [50, 50],
  'hermanns-tortoise': [32, 50],
  'himalayan-cat': [50, 50],
  'holland-lop': [50, 50],
  horse: [50, 50],
  'house-rabbit': [50, 50],
  'indian-ringneck': [50, 50],
  'indian-spitz': [50, 50],
  'indie-cat': [50, 50],
  'indie-dog': [40, 50],
  'jack-russell': [50, 50],
  koi: [50, 50],
  'labrador-retriever': [50, 50],
  'land-hermit-crab': [50, 50],
  'leopard-gecko': [42, 50],
  'lhasa-apso': [50, 50],
  'lionhead-rabbit': [50, 50],
  'lovebird-pair': [50, 50],
  'maine-coon': [50, 50],
  maltese: [50, 50],
  'miniature-schnauzer': [50, 50],
  'mudhol-hound': [50, 50],
  'neon-tetra': [55, 50],
  'norwegian-forest-cat': [50, 50],
  'oscar-fish': [58, 50],
  'pacific-parrotlet': [50, 50],
  'pembroke-corgi': [50, 50],
  'persian-cat': [50, 50],
  pig: [50, 50],
  'planted-betta-aquascape': [42, 50],
  platy: [55, 50],
  'pomeranian-spitz': [50, 50],
  pug: [50, 50],
  'pygmy-hedgehog': [53, 50],
  rajapalayam: [57, 34],
  rottweiler: [50, 50],
  'russian-blue': [50, 50],
  'russian-tortoise': [45, 50],
  'saint-bernard': [50, 42],
  samoyed: [50, 50],
  'scottish-fold': [50, 50],
  sheep: [50, 31],
  'shiba-inu': [50, 50],
  'siamese-cat': [50, 50],
  'siberian-husky': [50, 50],
  'society-finch': [50, 50],
  'sphynx-cat': [50, 50],
  'sugar-glider': [55, 50],
  'sun-conure': [50, 50],
  'syrian-hamster': [50, 50],
  'toy-poodle': [50, 50],
  'turkish-angora': [50, 42],
  'whites-tree-frog': [42, 50],
  'yorkshire-terrier': [50, 50],
  'zebra-finch': [50, 50],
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
