import Pip from './Pip';
import Mochi from './Mochi';
import Boba from './Boba';
import Pebble from './Pebble';
import Nori from './Nori';
import Ziggy from './Ziggy';
import PetAccessories from './PetAccessories';

import { playPetVoice } from '../../services/petVoice';

export { Pip, Mochi, Boba, Pebble, Nori, Ziggy, PetAccessories };

export const PET_COMPONENTS = {
  pip: Pip,
  mochi: Mochi,
  boba: Boba,
  pebble: Pebble,
  nori: Nori,
  ziggy: Ziggy,
};

export const PET_SPECIES = [
  { id: 'pip', defaultName: 'Pip', species: 'Coral Flower Sprite', tagline: 'Sunny petals & big hype energy!' },
  { id: 'mochi', defaultName: 'Mochi', species: 'Playful Ink Cat', tagline: 'Purrs loudly when you finish tasks.' },
  { id: 'boba', defaultName: 'Boba', species: 'Chubby Shiba Pup', tagline: 'Loyal cheerleader for daily streaks!' },
  { id: 'pebble', defaultName: 'Pebble', species: 'Smiley Froggy', tagline: 'Ribbit! Hopping toward calm goals.' },
  { id: 'nori', defaultName: 'Nori', species: 'Baby Panda', tagline: 'Snacks, naps, and smart money moves.' },
  { id: 'ziggy', defaultName: 'Ziggy', species: 'Starry Cloud Buddy', tagline: 'Floating through big dreams with you.' },
];

export const PET_ACCESSORIES = [
  { id: 'none', label: 'None', emoji: '✨' },
  { id: 'glasses', label: 'Glasses', emoji: '👓' },
  { id: 'crown', label: 'Crown', emoji: '👑' },
  { id: 'sprout', label: 'Sprout', emoji: '🌱' },
  { id: 'scarf', label: 'Scarf', emoji: '🧣' },
  { id: 'headphones', label: 'Headphones', emoji: '🎧' },
  { id: 'bowtie', label: 'Bowtie', emoji: '🎀' },
];

export const PET_PERSONALITIES = [
  { id: 'hype', label: 'Hype Cheerleader', emoji: '🎉', desc: 'Loudest fan, confetti energy!' },
  { id: 'zen', label: 'Cozy Zen Buddy', emoji: '🍵', desc: 'Gentle, grounding & calm.' },
  { id: 'witty', label: 'Witty Coach', emoji: '🧠', desc: 'Clever nudges & sharp focus.' },
  { id: 'gremlin', label: 'Chaotic Gremlin', emoji: '⚡', desc: 'Playful mischief & bold dares.' },
];

export function PetAvatar({ species = 'pip', accessory = 'none', sizeClass = 'w-12 h-12', extraClass = 'pet-idle', playSound = true }) {
  const Body = PET_COMPONENTS[species] || Ziggy;
  return (
    <svg
      onClick={playSound ? () => playPetVoice(species) : undefined}
      className={`${sizeClass} ${extraClass} shrink-0 ${playSound ? 'cursor-pointer' : ''}`}
      viewBox="-2 -2 68 68"
      fill="none"
      aria-label={species}
    >
      <Body />
      <PetAccessories accessory={accessory} />
    </svg>
  );
}
