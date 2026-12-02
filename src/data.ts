import raw from './data/idle-management.json'

/** Exported from the game by Unity's menu Workhero/Wiki/Export Idle Management Data (Editor/WikiDataExporter.cs). */
export const wiki = raw
export type Prop = typeof wiki.props[number]
export type Lesson = typeof wiki.lessons[number]
export type Job = typeof wiki.jobs[number]
export type Goal = typeof wiki.missions[number]

/** Game hours as the game writes them: "1 day 6 hours", "18 hours". */
export function hoursText(hours: number, id = false): string {
  const days = Math.floor(hours / 24)
  const rest = hours % 24
  const day = id ? 'hari' : days === 1 ? 'day' : 'days'
  const hour = id ? 'jam' : rest === 1 ? 'hour' : 'hours'
  if (days === 0) return `${rest} ${hour}`
  return rest === 0 ? `${days} ${day}` : `${days} ${day} ${rest} ${hour}`
}
