import {
  ArrowUpDown, Armchair, Award, Baby, BadgeCheck, BatteryCharging, Bike, BookOpen, Briefcase, Building2, Car, Cctv,
  Clock, Coffee, Compass, Dog, Droplets, Dumbbell, Fence, Film, Flame, Flower2, Footprints, Gamepad2, Gem, Goal,
  Handshake, HeartHandshake, House, KeyRound, Landmark, Leaf, Lightbulb, MapPin, Mountain, Music, PartyPopper,
  Recycle, Ruler, ShieldCheck, Sofa, Sparkles, SquareParking, Store, Sun, Target, Theater, TreePalm, Trees, Trophy,
  Users, Utensils, Volleyball, Waves, Wifi, Zap, type LucideIcon,
} from "lucide-react";

/** Icons selectable in the admin for amenities, values and "why choose us" items. */
export const ICONS: Record<string, LucideIcon> = {
  pool: Waves, gym: Dumbbell, garden: Trees, kids: Baby, security: ShieldCheck, cctv: Cctv, parking: SquareParking,
  car: Car, power: Zap, ev: BatteryCharging, clubhouse: Building2, wifi: Wifi, cafe: Coffee, cycling: Bike,
  flowers: Flower2, games: Gamepad2, music: Music, solar: Sun, water: Droplets, firepit: Flame, party: PartyPopper,
  jogging: Footprints, sports: Trophy, pets: Dog, retail: Store, lift: ArrowUpDown, green: Leaf, sparkle: Sparkles,
  award: Award, handshake: Handshake, clock: Clock, gem: Gem, trust: HeartHandshake, landmark: Landmark,
  ruler: Ruler, home: House, location: MapPin, verified: BadgeCheck, community: Users, mountain: Mountain,
  lounge: Sofa, dining: Utensils, library: BookOpen, theatre: Film, recycle: Recycle, fence: Fence, key: KeyRound,
  volleyball: Volleyball, amphitheatre: Theater, seating: Armchair, office: Briefcase, target: Target,
  compass: Compass, idea: Lightbulb, goal: Goal, beach: TreePalm,
};

export const ICON_NAMES = Object.keys(ICONS);

export function Icon({ name, className, size = 22 }: { name: string; className?: string; size?: number }) {
  const C = ICONS[name] ?? Sparkles;
  return <C className={className} size={size} strokeWidth={1.5} />;
}
