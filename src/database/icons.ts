import { BonfireIcon } from '@solar-icons/react-native/bold/bonfire';
import { DangerTriangleIcon } from '@solar-icons/react-native/bold/danger-triangle';
import { EyeIcon } from '@solar-icons/react-native/bold/eye';
import { FireIcon } from '@solar-icons/react-native/bold/fire';
import { GhostIcon } from '@solar-icons/react-native/bold/ghost';
import { LeafIcon } from '@solar-icons/react-native/bold/leaf';
import { MagicWandIcon } from '@solar-icons/react-native/bold/magic-wand';
import { MirrorIcon } from '@solar-icons/react-native/bold/mirror';
import { MoonIcon } from '@solar-icons/react-native/bold/moon';
import { MoonSleepIcon } from '@solar-icons/react-native/bold/moon-sleep';
import { MusicNoteIcon } from '@solar-icons/react-native/bold/music-note';
import { PawIcon } from '@solar-icons/react-native/bold/paw';
import { ShieldIcon } from '@solar-icons/react-native/bold/shield';
import { StarIcon } from '@solar-icons/react-native/bold/star';
import { TornadoIcon } from '@solar-icons/react-native/bold/tornado';
import { WalkingIcon } from '@solar-icons/react-native/bold/walking';
import { WaterIcon } from '@solar-icons/react-native/bold/water';

import { BoneIcon } from '@solar-icons/react-native/bold/bone';
import { ConfettiIcon } from '@solar-icons/react-native/bold/confetti';
import { CrownIcon } from '@solar-icons/react-native/bold/crown';
import { DangerIcon } from '@solar-icons/react-native/bold/danger';
import { FlameIcon } from '@solar-icons/react-native/bold/flame';
import { HeartIcon } from '@solar-icons/react-native/bold/heart';
import { MasksIcon } from '@solar-icons/react-native/bold/masks';
import { MoonStarsIcon } from '@solar-icons/react-native/bold/moon-stars';
import { MusicNotesIcon } from '@solar-icons/react-native/bold/music-notes';
import { RunningIcon } from '@solar-icons/react-native/bold/running';
import { SirenIcon } from '@solar-icons/react-native/bold/siren';
import { SunIcon } from '@solar-icons/react-native/bold/sun';
import { WaterdropIcon } from '@solar-icons/react-native/bold/waterdrop';

import type { TraitIcon } from '@ui/TraitCards';

const icons: Record<string, TraitIcon> = {
  bone: BoneIcon,
  confetti: ConfettiIcon,
  crown: CrownIcon,
  danger: DangerIcon,
  flame: FlameIcon,
  heart: HeartIcon,
  masks: MasksIcon,
  'moon-stars': MoonStarsIcon,
  'music-notes': MusicNotesIcon,
  running: RunningIcon,
  siren: SirenIcon,
  sun: SunIcon,
  waterdrop: WaterdropIcon,
  bonfire: BonfireIcon,
  'danger-triangle': DangerTriangleIcon,
  eye: EyeIcon,
  fire: FireIcon,
  ghost: GhostIcon,
  leaf: LeafIcon,
  'magic-wand': MagicWandIcon,
  mirror: MirrorIcon,
  moon: MoonIcon,
  'moon-sleep': MoonSleepIcon,
  'music-note': MusicNoteIcon,
  paw: PawIcon,
  shield: ShieldIcon,
  tornado: TornadoIcon,
  walking: WalkingIcon,
  water: WaterIcon,
};

export function getIcon(name: string): TraitIcon {
  return icons[name] ?? StarIcon;
}
