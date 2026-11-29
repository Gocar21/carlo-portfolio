import {
  Bug,
  Command,
  Compass,
  Contrast,
  FolderCheck,
  Gamepad2,
  Heart,
  IdCard,
  Moon,
  ScanSearch,
  ShieldCheck,
  Sparkles,
  SquareTerminal,
  Trophy,
} from 'lucide-react'

/**
 * Achievements visitors can unlock while exploring the site.
 * They're about the visitor (not about me), and the XP is just for fun.
 */
export const ACHIEVEMENTS = [
  { id: 'hello', title: 'Hello, World', description: 'Started exploring the portfolio.', icon: Sparkles, points: 5 },
  { id: 'lanyard', title: 'Hands On', description: 'Gave the ID badge a swing.', icon: IdCard, points: 10 },
  { id: 'two-sides', title: 'Two Sides', description: 'Saw what happens after the build.', icon: Contrast, points: 10 },
  { id: 'power-user', title: 'Power User', description: 'Opened the command palette.', icon: Command, points: 10 },
  { id: 'root', title: 'Root Access', description: 'Ran 5 commands in the terminal.', icon: SquareTerminal, points: 15 },
  { id: 'good-taste', title: 'Excellent Taste', description: "Ran 'hire carlo' in the terminal.", icon: Heart, points: 15 },
  { id: 'first-bug', title: 'First Bug', description: 'Squashed a hidden bug.', icon: Bug, points: 10 },
  { id: 'exterminator', title: 'Exterminator', description: 'Found every hidden bug.', icon: ShieldCheck, points: 30 },
  { id: 'arcade', title: 'Arcade Tester', description: 'Played a round of Bug Smasher.', icon: Gamepad2, points: 10 },
  { id: 'lead-qa', title: 'Lead QA', description: 'Scored 30+ in Bug Smasher.', icon: Trophy, points: 25 },
  { id: 'inspector', title: 'Inspector', description: 'Turned on Debug Mode.', icon: ScanSearch, points: 15 },
  { id: 'case-closed', title: 'Case Closed', description: 'Opened every project.', icon: FolderCheck, points: 20 },
  { id: 'explorer', title: 'Explorer', description: 'Visited every section of the site.', icon: Compass, points: 15 },
  { id: 'night-owl', title: 'Night Owl', description: 'Browsed between midnight and 5 AM.', icon: Moon, points: 10 },
]

export const TOTAL_XP = ACHIEVEMENTS.reduce((sum, a) => sum + a.points, 0)
