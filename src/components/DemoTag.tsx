import { useLang } from '../i18n'

/** The label the demo build puts on what it locks; the wiki shows the same words. */
export default function DemoTag() {
  const { tr } = useLang()
  return <span className="demo-tag" title={tr('Locked in the demo build', 'Terkunci di versi demo')}>Not available on Demo</span>
}
