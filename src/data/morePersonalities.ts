/**
 * Personality archetypes for the remaining pets, so every one of the 106 pets on the site
 * can be a Personality Check result. Traits: [energy, social, affection, routine, night, bold, voice], each -2 … +2.
 */
import type { AnimalArchetype, TraitVector } from './personalities';

type Row = [
  id: string,
  animalName: string,
  title: string,
  oneLiner: string,
  socialBattery: string,
  peakHour: string,
  loveLanguage: string,
  bestie: string,
  chaotic: string,
  traits: [number, number, number, number, number, number, number],
];

const ROWS: Row[] = [
  // ---- Dogs ---------------------------------------------------------------
  ['french-bulldog', 'French Bulldog', 'The Couch Comedian', 'Dramatic, a little snore-y and the funniest one in the room without even trying.', 'Medium, then nap', 'Post-Lunch Nap', 'Lap time', 'Pug', 'Border Collie', [-1, 1, 2, 0, 0, 0, 1]],
  ['dachshund', 'Dachshund', 'The Stubborn Little Detective', 'Short, loud and completely sure you are right. You will dig until you find the truth.', 'Selective but fierce', 'Snack O’Clock', 'Burrowing under blankets together', 'Jack Russell Terrier', 'Persian Cat', [0, 0, 1, -1, 0, 2, 2]],
  ['cocker-spaniel', 'Cocker Spaniel', 'The Gentle People-Pleaser', 'Soft-hearted and sweet, you just want everyone to be happy (and to be told you are good).', 'Steady & warm', 'Morning Walk', 'Praise and belly rubs', 'Cavalier King Charles', 'Siberian Husky', [0, 2, 2, 2, -1, -1, -1]],
  ['doberman', 'Doberman', 'The Elegant Bodyguard', 'Sleek, focused and quietly protective. Few people get in, but those who do are yours forever.', 'Low, loyal', '6:00 AM Patrol', 'Guarding your people', 'German Shepherd', 'Pomeranian', [1, -1, 1, 2, 0, 2, -1]],
  ['toy-poodle', 'Poodle', 'The Clever Show-Off', 'Smart, stylish and secretly the brain of the group. You learn everything fast and love an audience.', 'High in good company', 'Brunch Hour', 'Learning tricks together', 'Border Collie', 'Bulldog energy', [1, 2, 0, 1, 0, 1, 1]],
  ['rottweiler', 'Rottweiler', 'The Big Softie Guardian', 'Tough outside, total marshmallow inside. You protect your people and then lean on them for cuddles.', 'Family only', 'Evening Lean-In', 'Leaning on you', 'Doberman', 'Siamese Cat', [0, -1, 2, 2, 0, 1, -1]],
  ['boxer', 'Boxer', 'The Forever Teenager', 'Bouncy, goofy and allergic to sitting still. Every day is a party and you are the host.', 'Always on', 'Zoomies Hour', 'Wrestling and play', 'Labrador Retriever', 'British Shorthair', [2, 2, 1, -2, 0, 1, 1]],
  ['great-dane', 'Great Dane', 'The Gentle Giant', 'Huge presence, soft soul. You still think you are a lap dog and nobody has the heart to correct you.', 'Calm & cuddly', 'Sofa Time', 'Sitting on your feet', 'Saint Bernard', 'Jack Russell Terrier', [-2, 1, 2, 0, 0, -1, -1]],
  ['cavalier-king-charles', 'Cavalier King Charles', 'The Professional Cuddler', 'Sweet, gentle and happiest on a warm lap. Conflict? Not in your house.', 'Cosy & low-key', 'Lazy Morning', 'Lap time, all the time', 'Maltese', 'Beagle', [-1, 1, 2, 1, -1, -2, -1]],
  ['lhasa-apso', 'Lhasa Apso', 'The Tiny Palace Guard', 'Dignified, independent and suspicious of strangers. You decide who is worthy.', 'Selective', 'Afternoon Watch', 'Respecting your space', 'Shiba Inu', 'Golden Retriever', [-1, -2, 0, 1, 0, 1, 1]],
  ['maltese', 'Maltese', 'The Pampered Sweetheart', 'Soft, gentle and a little bit fancy. You like your routine, your blanket and your person.', 'Small circle', 'Grooming Hour', 'Gentle attention', 'Cavalier King Charles', 'Beagle', [-1, 0, 2, 2, 0, -2, 0]],
  ['yorkshire-terrier', 'Yorkshire Terrier', 'The Big Boss in a Small Bow', 'Tiny body, huge opinions. You run the house and everyone knows it.', 'High & bossy', 'Doorbell Hour', 'Being carried like royalty', 'Chihuahua', 'Great Dane', [1, 1, 0, -1, 0, 2, 2]],
  ['dalmatian', 'Dalmatian', 'The Spotted Marathoner', 'Stylish, sporty and always ready for a long run at sunrise.', 'Active & social', '6:30 AM Run', 'Adventures outdoors', 'Labrador Retriever', 'Persian Cat', [2, 1, 0, 0, -2, 1, 1]],
  ['saint-bernard', 'Saint Bernard', 'The Slow & Steady Rescuer', 'Patient, kind and always the one who shows up when someone needs help.', 'Warm, unhurried', 'Snowy Morning', 'Being there when it counts', 'Great Dane', 'Ferret', [-2, 1, 1, 1, -1, 1, -1]],
  ['rajapalayam', 'Rajapalayam', 'The Loyal Royal', 'Proud, brave and devoted to one family. Strangers get the side-eye; your people get everything.', 'One-family dog', 'Dawn Patrol', 'Fierce loyalty', 'Indie Dog', 'Golden Retriever', [1, -2, 1, 1, -1, 2, 0]],
  ['mudhol-hound', 'Mudhol Hound', 'The Silent Sprinter', 'Quiet, graceful and lightning fast when it matters. You let your actions talk.', 'Low-key', 'Early Morning Sprint', 'Running side by side', 'Border Collie', 'Pomeranian', [2, -1, 0, 1, -1, 1, -2]],
  ['indian-spitz', 'Indian Spitz', 'The Cheerful Alarm System', 'Fluffy, friendly and very vocal. Nothing happens on your street without you announcing it.', 'Bright & chatty', 'Morning Update', 'Talking to you', 'Pomeranian', 'Ball Python', [1, 1, 1, 0, -1, 0, 2]],
  ['pembroke-corgi', 'Pembroke Welsh Corgi', 'The Bossy Little Herder', 'Short legs, big plans. You keep everyone organised and on schedule, whether they like it or not.', 'Social organiser', 'Planning Hour', 'Quality time with a plan', 'Border Collie', 'Ferret', [1, 1, 1, 2, -1, 1, 1]],
  ['samoyed', 'Samoyed', 'The Smiling Cloud', 'Fluffy, friendly and always smiling. You talk a lot and hug even more.', 'Full & fluffy', 'Snow Day', 'Hugs and chatter', 'Golden Retriever', 'Persian Cat', [1, 2, 2, -1, 0, 0, 2]],
  ['jack-russell', 'Jack Russell Terrier', 'The Tiny Tornado', 'Pure energy and zero chill. If there is a hole, a ball or a squirrel, you are on it.', 'Endless', 'All Day, Every Day', 'Games that never end', 'Beagle', 'Persian Cat', [2, -1, 0, -2, 0, 2, 0]],
  ['miniature-schnauzer', 'Miniature Schnauzer', 'The Mustached Critic', 'Alert, opinionated and very good at commentary. You notice everything and say so.', 'Medium, observant', 'Window Watch', 'Being kept in the loop', 'Dachshund', 'Sugar Glider', [0, 0, 0, 1, 0, 1, 2]],
  ['australian-shepherd', 'Australian Shepherd', 'The Overthinking Athlete', 'Brilliant, devoted and always needing a job. You love hard and work harder.', 'High with your people', 'Training Time', 'Doing everything together', 'Border Collie', 'Exotic Shorthair', [2, 0, 2, 1, -1, 0, 0]],

  // ---- Cats ---------------------------------------------------------------
  ['bengal-cat', 'Bengal Cat', 'The Wild Parkour Pro', 'Jungle energy in a living room. You climb, explore and run the night.', 'High, on your terms', '3:00 AM Zoomies', 'Play that feels like a hunt', 'Abyssinian', 'Persian Cat', [2, 0, -1, -1, 2, 2, 1]],
  ['scottish-fold', 'Scottish Fold', 'The Owl-Faced Homebody', 'Calm, sweet and happiest in your favourite spot with your favourite person nearby.', 'Low & cosy', 'Sunny Window', 'Quiet company', 'British Shorthair', 'Bengal Cat', [-1, 0, 1, 2, 0, -2, -2]],
  ['sphynx-cat', 'Sphynx Cat', 'The Warmth-Seeking Extrovert', 'Bold, cuddly and always under the blanket with someone. Personal space? Never heard of it.', 'Very high', 'Blanket Hour', 'Skin-to-skin snuggles', 'Devon Rex', 'Russian Blue', [1, 2, 2, -1, 1, 0, 1]],
  ['russian-blue', 'Russian Blue', 'The Quiet Loyalist', 'Shy with strangers, deeply devoted to your person. Calm routine is your love language.', 'Tiny but loyal', 'Quiet Evening', 'Gentle routine', 'Scottish Fold', 'Siamese Cat', [0, -2, 2, 1, 0, -2, -2]],
  ['abyssinian', 'Abyssinian', 'The Curious Climber', 'Always busy, always curious. You need to see what is on top of every shelf.', 'Busy & bright', 'Mid-Morning Mission', 'Exploring together', 'Bengal Cat', 'Exotic Shorthair', [2, 1, 0, -1, 0, 2, 0]],
  ['norwegian-forest-cat', 'Norwegian Forest Cat', 'The Outdoorsy Viking', 'Independent, brave and a bit mysterious. You love the night and your own adventures.', 'Self-sufficient', 'Moonlit Prowl', 'Side-by-side, not on top', 'Maine Coon', 'Pomeranian', [0, -1, 0, 0, 1, 2, -1]],
  ['birman', 'Birman', 'The Gentle Diplomat', 'Soft-spoken and easy to love. You keep the peace and make everyone comfortable.', 'Calm & kind', 'Afternoon Nap', 'Gentle company', 'Ragdoll-ish friends', 'Beagle', [-1, 1, 1, 1, 0, -1, -1]],
  ['exotic-shorthair', 'Exotic Shorthair', 'The Lazy Sunday', 'Low effort, high comfort. You have perfected the art of doing nothing beautifully.', 'Low & content', 'Noon Nap', 'Sitting close, quietly', 'Persian Cat', 'Jack Russell Terrier', [-2, 0, 1, 1, 0, -1, -2]],
  ['american-shorthair', 'American Shorthair', 'The Easygoing All-Rounder', 'Friendly, steady and fine with almost anything. The low-drama friend everyone needs.', 'Balanced', 'Breakfast Time', 'Easy companionship', 'Golden Retriever', 'Bengal Cat', [0, 1, 0, 1, -1, 0, 0]],
  ['devon-rex', 'Devon Rex', 'The Pixie Prankster', 'Mischievous, clingy and hilarious. You climb onto shoulders and into hearts.', 'High & playful', 'Midnight Mischief', 'Riding on your shoulder', 'Sphynx Cat', 'British Shorthair', [2, 1, 2, -2, 1, 1, 0]],
  ['turkish-angora', 'Turkish Angora', 'The Graceful Show-Stealer', 'Elegant, lively and the star of every room. You like attention, but on your terms.', 'Bright', 'Golden Hour', 'Admiration', 'Siamese Cat', 'Ball Python', [1, 1, 0, -1, 0, 1, 1]],
  ['himalayan-cat', 'Himalayan Cat', 'The Royal Snuggler', 'Fluffy, calm and very particular about your routine. Pamper you and you are anyone’s.', 'Low, loyal', 'Brushing Hour', 'Grooming and gentle care', 'Persian Cat', 'Ferret', [-2, -1, 2, 2, -1, -1, -1]],
  ['burmese-cat', 'Burmese Cat', 'The Velcro Cat', 'Affectionate, people-loving and always where you are. Doors are an insult.', 'High with people', 'Welcome-Home Hour', 'Following you everywhere', 'Siamese Cat', 'Russian Blue', [0, 2, 2, 1, -1, 0, 1]],

  // ---- Birds --------------------------------------------------------------
  ['budgerigar', 'Budgie Pair', 'The Chatty Duo', 'Bright, social and always chatting. You are better with your best friend by your side.', 'Group chat energy', 'Sunrise Chatter', 'Talking all day', 'Lovebird Pair', 'Ball Python', [1, 2, 0, 0, -2, 0, 2]],
  ['indian-ringneck', 'Ringneck Parakeet', 'The Independent Talker', 'Clever, chatty and a little aloof. You love to talk, just not to be held.', 'Medium', 'Morning Monologue', 'Conversation, not cuddles', 'African Grey', 'Golden Retriever', [1, -1, -1, 0, -1, 1, 2]],
  ['zebra-finch', 'Zebra Finch', 'The Busy Little Crew', 'Always busy, always with your crew. You chirp along to a routine that works.', 'Squad mode', 'Early Bird Shift', 'Being part of the flock', 'Society Finch', 'Ball Python', [2, 2, -1, 1, -1, -1, 1]],
  ['sun-conure', 'Sun Conure', 'The Loudest Sunshine', 'Bright, loud and full of love. You do not enter rooms; you arrive.', 'Max volume', 'Sunrise Scream', 'Attention, loudly', 'Pomeranian', 'Russian Blue', [2, 2, 1, -1, -1, 1, 2]],
  ['green-cheeked-conure', 'Green-Cheeked Conure', 'The Pocket Clown', 'Playful, cuddly and a little cheeky. You would live in a hoodie pocket if allowed.', 'High & snuggly', 'Afternoon Play', 'Snuggles and silly games', 'Devon Rex', 'British Shorthair', [1, 1, 2, -1, 0, 1, 1]],
  ['society-finch', 'Society Finch', 'The Peacekeeper', 'Gentle, social and allergic to drama. You get along with absolutely everyone.', 'Easygoing group', 'Morning Hangout', 'Peaceful company', 'Zebra Finch', 'Chihuahua', [0, 2, 0, 1, -1, -2, 0]],
  ['fancy-pigeon', 'Fancy Pigeon', 'The Homing Romantic', 'Loyal, steady and always finding your way back home to your person.', 'Calm & loyal', 'Dawn Flight', 'Coming home to you', 'Lovebird Pair', 'Ferret', [0, 1, 1, 2, -2, 0, -1]],
  ['backyard-chicken', 'Hen', 'The Early-Rising Gossip', 'Up with the sun, loud about it and always in the middle of the flock news.', 'Social, scheduled', '5:30 AM Announcement', 'Treats and gossip', 'Budgie Pair', 'Bengal Cat', [1, 2, 0, 2, -2, 0, 2]],
  ['pacific-parrotlet', 'Pacific Parrotlet', 'The Pint-Sized Diva', 'Tiny, fearless and full of attitude. You pick your person and guard them.', 'One person, fiercely', 'Anytime', 'Loyal one-on-one time', 'Chihuahua', 'Great Dane', [1, -1, 1, 0, 0, 2, 1]],

  // ---- Small pets ---------------------------------------------------------
  ['chinchilla', 'Chinchilla', 'The Midnight Dust-Bather', 'Soft, shy and secretly a night athlete. You come alive when the lights go off.', 'Low by day', 'Midnight Spa', 'Quiet trust over time', 'Sugar Glider', 'Beagle', [1, -1, -1, 0, 2, -1, -1]],
  ['dwarf-hamster', 'Dwarf Hamster', 'The Tiny Night Shift', 'Small, speedy and fiercely independent. You run your own little empire after dark.', 'Solo', '2:00 AM Wheel Run', 'Leave snacks, not hugs', 'Syrian Hamster', 'Golden Retriever', [2, -1, -2, 0, 2, 0, -2]],
  ['gerbil', 'Gerbil', 'The Busy Digger', 'Curious, social and always building something. Idle hands? Not yours.', 'Busy & friendly', 'Daytime Dig', 'Doing projects together', 'Degu', 'Ball Python', [2, 1, 0, 1, -1, 0, -1]],
  ['fancy-mouse', 'Fancy Mouse', 'The Shy Snack Thief', 'Curious but cautious, social with your crew and secretly busiest at night.', 'Small crew', 'Late-Night Snack', 'Safe, cosy hideouts', 'Fancy Rat', 'Bengal Cat', [1, 1, -1, -1, 2, -2, -1]],
  ['degu', 'Degu', 'The Chatty Day-Worker', 'Social, talkative and up with the sun. You thrive on routine and friends.', 'Group energy', 'Morning Chatter', 'Talking and grooming', 'Gerbil', 'Leopard Gecko', [2, 2, 0, 1, -2, 0, 1]],
  ['holland-lop', 'Holland Lop', 'The Floppy Sweetheart', 'Gentle, quiet and very soft-hearted. You love calm days and gentle hands.', 'Low & gentle', 'Dusk Nibbles', 'Gentle pets', 'Guinea Pig', 'Jack Russell Terrier', [-1, 0, 2, 0, 0, -2, -2]],
  ['lionhead-rabbit', 'Lionhead Rabbit', 'The Fluffy Diva', 'Big hair, bigger personality. Playful at dusk and a little dramatic about it.', 'Moody', 'Dusk Zoomies', 'Respect and treats', 'House Rabbit', 'Beagle', [1, 0, 0, -1, 1, 1, -1]],

  // ---- Aquatic ------------------------------------------------------------
  ['fancy-goldfish', 'Fancy Goldfish', 'The Calm Optimist', 'Easygoing, cheerful and happiest with a good routine and a good friend.', 'Calm', 'Feeding Time', 'Steady company', 'Koi', 'Oscar Fish', [-1, 1, 0, 1, 0, 0, -1]],
  ['guppy', 'Guppy', 'The Colourful Party Starter', 'Bright, busy and best in a crowd. Life is a party and everyone is invited.', 'Full party mode', 'All Day', 'Being part of the crowd', 'Neon Tetra', 'Ball Python', [2, 2, 0, -1, 0, 1, 0]],
  ['freshwater-angelfish', 'Angelfish', 'The Elegant Boss', 'Graceful, calm and quietly in charge. You glide through life with style.', 'Selective', 'Evening Glide', 'Personal space', 'Koi', 'Guppy', [-1, 0, -1, 1, 0, 1, -1]],
  ['cherry-shrimp', 'Cherry Shrimp', 'The Quiet Little Worker', 'Busy, low-key and happiest keeping things tidy. Small but mighty.', 'Quiet colony', 'Always Working', 'A clean, peaceful home', 'Corydoras', 'Oscar Fish', [1, 1, -1, 2, 0, -2, -2]],
  ['corydoras', 'Corydoras', 'The Cheerful Tidy-Upper', 'Friendly, social and always cleaning up after everyone. The group would fall apart without you.', 'Squad mode', 'Twilight Shift', 'Doing things as a team', 'Cherry Shrimp', 'Oscar Fish', [1, 2, 0, 1, 1, -1, -1]],
  ['platy', 'Platy', 'The Easy Friend', 'Peaceful, bright and easy to get along with. No drama, just good vibes.', 'Easygoing', 'Morning Feed', 'Simple, steady care', 'Guppy', 'Oscar Fish', [0, 1, 0, 0, -1, 0, -1]],
  ['oscar-fish', 'Oscar Fish', 'The Moody Pet With Opinions', 'Big personality, strong opinions and surprisingly loyal to your person.', 'One person', 'Feeding Drama', 'Recognising your face', 'Koi', 'Neon Tetra', [-1, -1, 1, 0, 0, 1, 0]],

  // ---- Exotic -------------------------------------------------------------
  ['corn-snake', 'Corn Snake', 'The Calm Explorer', 'Curious, gentle and low-maintenance. You explore quietly and never make a fuss.', 'Low', 'Dusk Wander', 'Calm handling', 'Ball Python', 'Sun Conure', [0, -1, -1, 0, 1, 1, -2]],
  ['crested-gecko', 'Crested Gecko', 'The Chill Night Jumper', 'Easygoing by day, a little wild by night. You leap first and think later.', 'Low', 'Midnight Leap', 'A cosy jungle home', 'Leopard Gecko', 'Golden Retriever', [0, -1, 0, -1, 2, 0, -2]],
  ['blue-tongued-skink', 'Blue-Tongued Skink', 'The Curious Couch Potato', 'Chill, curious and happy to hang out. A little bold, mostly lazy, always lovable.', 'Medium-low', 'Basking Hour', 'Hanging out together', 'Bearded Dragon', 'Ferret', [-1, 0, 1, 1, -1, 1, -1]],
  ['whites-tree-frog', 'White’s Tree Frog', 'The Sleepy Smiler', 'Calm, smiley and nocturnal. You nap all day and serenade the night.', 'Low', 'Night Song', 'Being left to chill', 'Crested Gecko', 'Border Collie', [-2, 0, 0, 0, 2, -1, 0]],
  ['land-hermit-crab', 'Hermit Crab', 'The Shy Nester', 'Social with your crew, shy with everyone else. You come out at night to redecorate.', 'Crew only', 'Night Shopping', 'A safe shell and good company', 'Neon Tetra', 'Beagle', [0, 2, -1, 0, 2, -2, -2]],
  ['russian-tortoise', 'Russian Tortoise', 'The Stubborn Little Tank', 'Slow, sure and surprisingly bold. You go where you want, when you want.', 'Solo', 'Midday Sunbath', 'Respecting your pace', 'Hermann’s Tortoise', 'Sun Conure', [-1, -1, -1, 1, -1, 2, -2]],

  // ---- Farm animals -------------------------------------------------------
  ['cow', 'Cow', 'The Gentle Grounding Force', 'Calm, kind and steady as the sunrise. People feel safe the moment you walk in.', 'Slow & steady', '6:00 AM Chai', 'Quiet company', 'Sheep', 'Goat', [-2, 1, 1, 2, -2, -1, 0]],
  ['horse', 'Horse', 'The Free-Spirited Loyalist', 'Strong, sensitive and made for open roads. Earn your trust and you will carry them anywhere.', 'High outdoors', 'Golden-Hour Ride', 'Adventures side by side', 'Border Collie', 'Persian Cat', [2, 0, 1, 1, -1, 2, -2]],
  ['goat', 'Goat', 'The Lovable Troublemaker', 'Curious, loud and climbing on things you were told not to. Rules are just puzzles to you.', 'Chaotic good', 'Whenever the gate is open', 'Mischief together', 'Beagle', 'British Shorthair', [2, 1, 1, -2, -1, 2, 2]],
  ['sheep', 'Sheep', 'The Cosy Group-Chat Regular', 'Gentle, loyal to your crew and happiest when everyone sticks to the plan.', 'Squad mode', 'Morning Graze', 'Doing everything together', 'Cow', 'Ferret', [-1, 2, 0, 2, -1, -2, -1]],
  ['duck', 'Duck', 'The Cheerful Chatterbox', 'Waddling through life with a joke and a splash. You make every walk a parade.', 'Bubbly & social', 'Rainy-Day Splash', 'Talking all day', 'Hen', 'Ball Python', [1, 2, 1, 1, -1, 0, 2]],
  ['pig', 'Pig', 'The Secretly Brilliant Snuggler', 'Smarter than anyone expects and softer than anyone knows. You love snacks, naps and your people.', 'Warm but picky', 'Snack-Time Strategy', 'Belly rubs and treats', 'Labrador Retriever', 'Siamese Cat', [0, 1, 2, -1, 0, 1, 1]],
];

const toTraits = ([energy, social, affection, routine, night, bold, voice]: Row[9]): TraitVector => ({
  energy,
  social,
  affection,
  routine,
  night,
  bold,
  voice,
});

export const MORE_ARCHETYPES: AnimalArchetype[] = ROWS.map(([id, animalName, archetypeTitle, oneLiner, socialBattery, peakHour, loveLanguage, bestFriendMatch, chaoticMatch]) => ({
  id,
  animalName,
  archetypeTitle,
  imageUrl: `/images/pets/${id}.jpg`,
  accentColor: '#1F6FD6',
  bgTint: '#EEF5FD',
  oneLiner,
  socialBattery,
  peakHour,
  loveLanguage,
  bestFriendMatch,
  chaoticMatch,
  linkedPetId: id,
}));

export const MORE_ARCHETYPE_TRAITS: Record<string, TraitVector> = Object.fromEntries(
  ROWS.map((r) => [r[0], toTraits(r[9])])
);
