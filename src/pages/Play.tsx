import Player, { type Build } from './Player'

const game: Build = {
  folder: '/workhero-html/',
  title: 'Play Comfinette',
  turn: 'Comfinette plays in landscape only',
  turnHint: 'to play.',
  mouse: 'Comfinette needs a mouse and keyboard for now.',
  open: 'Play anyway',
  downloading: 'Downloading game update...',
  starting: 'Starting the game...',
  failed: 'Could not load the game',
}

export default function Play({ version }: { version: string | null }) {
  return <Player build={game} version={version} />
}
