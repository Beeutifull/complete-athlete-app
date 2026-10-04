import {
  Activity,
  AlertCircle,
  AlertOctagon,
  AlertTriangle,
  Armchair,
  ArrowLeft,
  ArrowRight,
  Ban,
  Bike,
  Box,
  Cable,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  CircleHelp,
  CircleOff,
  Clock,
  Crosshair,
  Download,
  Dumbbell,
  Eye,
  EyeOff,
  Footprints,
  Globe,
  Grip,
  Info,
  Lock,
  Mail,
  MessageSquare,
  Minus,
  Play,
  Plus,
  Repeat,
  Settings,
  Target,
  Thermometer,
  Timer,
  Trash2,
  TrendingUp,
  User,
  Waves,
  Weight,
  Wind,
  X,
  Zap,
} from 'lucide-react-native';
import type { ColorValue } from 'react-native';
import type { SvgProps } from 'react-native-svg';
import {
  Barbell,
  Hip,
  KneeLeft,
  KneeRight,
  LegPress,
  LowBack,
  PullUpBar,
  Shoulder,
  TrapBar,
} from './glyphs';

/**
 * The icon set is a closed list, not the whole of Lucide. A design system that lets any icon in
 * stops being a system: two screens end up with two different ideas of what "done" looks like.
 * Adding one is a deliberate edit here, with a note on what it means.
 *
 * Lucide rather than a font set: these are SVG, so they stay crisp at any size, take the colour
 * they are given, and need no font to load before the first frame.
 */
export const ICONS = {
  // navigacija i kretanje
  today: Target,
  progress: TrendingUp,
  me: User,
  back: ArrowLeft,
  forward: ArrowRight,
  chevron: ChevronRight,
  expand: ChevronDown,
  close: X,
  settings: Settings,

  // trening
  strength: Activity,
  cardio: Wind,
  timer: Timer,
  clock: Clock,
  calendar: Calendar,
  repeat: Repeat,
  plus: Plus,
  minus: Minus,
  play: Play,

  // stanje i bezbednost
  done: Check,
  doneCircle: CheckCircle2,
  pending: Circle,
  locked: Lock,
  blocked: Ban,
  pain: Crosshair,
  redFlag: AlertOctagon,
  warning: AlertTriangle,
  caution: AlertCircle,
  info: Info,
  soreness: Thermometer,
  sharp: Zap,

  // oprema (ključevi = API enum `equipment`, da mapa ide direktno iz odgovora)
  barbell: Barbell,
  dumbbell: Dumbbell,
  kettlebell: Weight,
  machine: Armchair,
  cable: Cable,
  bike: Bike,
  rower: Waves,
  treadmill: Footprints,
  pull_up_bar: PullUpBar,
  trap_bar: TrapBar,
  leg_press: LegPress,
  band: Grip,
  box: Box,

  // zglobovi (ključevi = API enum `loadedJoints`, plus strana kolena za ograničenja)
  knee: KneeLeft,
  knee_left: KneeLeft,
  knee_right: KneeRight,
  hip: Hip,
  shoulder: Shoulder,
  low_back: LowBack,
  none: CircleOff,
  other: CircleHelp,

  // nalog i podaci
  mail: Mail,
  password: Lock,
  show: Eye,
  hide: EyeOff,
  language: MessageSquare,
  timezone: Globe,
  export: Download,
  delete: Trash2,
} as const;

export type IconName = keyof typeof ICONS;

export interface IconProps extends Omit<SvgProps, 'color'> {
  name: IconName;
  size?: number;
  /** React Navigation hands its tint through as a `ColorValue`, so accept that too. */
  color?: ColorValue;
  /** Stroke width; 2 is Lucide's default and what the kit's line icons read like. */
  strokeWidth?: number;
}

export function Icon({ name, size = 20, color = '#81858D', strokeWidth = 2, ...rest }: IconProps) {
  const Glyph = ICONS[name];
  return <Glyph size={size} color={String(color)} strokeWidth={strokeWidth} {...rest} />;
}
