import { CodeXml, Globe, Database, Wrench, Bug } from 'lucide-react'

/**
 * Skill categories. Add or remove items freely; the layout adapts.
 * `highlight: true` gives a category the accent treatment.
 * `wide: true` lets a category span two columns on large screens.
 */
export const skillGroups = [
  {
    id: 'languages',
    title: 'Programming Languages',
    icon: CodeXml,
    items: ['C++', 'Java', 'JavaScript', 'Python', 'PHP'],
  },
  {
    id: 'web',
    title: 'Web Development',
    icon: Globe,
    items: ['HTML', 'CSS', 'Bootstrap'],
  },
  {
    id: 'database',
    title: 'Database Management',
    icon: Database,
    items: ['MySQL', 'PostgreSQL', 'SQL', 'MongoDB', 'Microsoft Access'],
  },
  {
    id: 'tools',
    title: 'Tools & Technologies',
    icon: Wrench,
    items: ['Git', 'GitHub', 'Visual Studio Code', 'XAMPP', 'Selenium', 'CustomTkinter'],
    wide: true,
  },
  {
    id: 'interests',
    title: 'Areas of Interest',
    icon: Bug,
    items: ['Software Testing', 'Quality Assurance', 'Debugging', 'Automation Testing', 'UI/UX Evaluation'],
    highlight: true,
  },
]

/** Number of distinct technologies listed (interest areas excluded). */
export const technologyCount = skillGroups
  .filter((group) => group.id !== 'interests')
  .reduce((sum, group) => sum + group.items.length, 0)
