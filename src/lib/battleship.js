export const COLUMNS = 'ABCDEFGHIJ';

export function squareName(x, y) {
  return `${COLUMNS[x]}${y + 1}`;
}

export function opponentOf(game) {
  return game.players.find((_, index) => index !== game.seat) ?? null;
}

export function statusLabel(game) {
  if (game.status === 'waiting') return 'Waiting for an opponent';
  if (game.status === 'playing') return game.turn === game.seat ? 'Your turn' : 'Their turn';
  return game.winner === game.seat ? 'You won' : 'You lost';
}
