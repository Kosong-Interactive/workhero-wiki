import { wiki } from '../data'
import { full } from '../format'
import Icon from './Icon'

/** Cash or Fame with the game's own icon (the banknote and the star of the Day card). */
export default function Currency({ kind, value }: { kind: 'cash' | 'fame'; value: number }) {
  return (
    <span className="currency" title={full(value)}>
      <Icon src={wiki.icons[kind]} size={16} />
      {full(value)}
    </span>
  )
}
