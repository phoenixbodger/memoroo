/**
 * Shared helpers for the multi-round flow used by every game.
 *
 * A "round" is one full play-through of a game (a solved board, one attempt, or
 * one question set). When more than one round is configured, each game shows a
 * per-round summary modal with a "Next Round" button between rounds, then a
 * final combined summary once every round is done.
 */
import { Modal } from '../shared/Modal.js'

/**
 * Build the `.stat-row` markup used inside round / summary modals.
 * Each row is { label, value, badge? }.
 */
export function statRowsHtml(rows) {
  return rows.map(r => {
    let html = '<div class="stat-row"><span>' + r.label + ':</span><strong>' + r.value + '</strong>'
    if (r.badge) html += '<span class="badge new-record">' + r.badge + '</span>'
    html += '</div>'
    return html
  }).join('')
}

/**
 * Show the "Round X of N complete" modal between rounds. `onNext` advances to
 * the next round and is guaranteed to run exactly once, whether the player
 * clicks "Next Round" or closes the modal another way.
 */
export function showRoundSummary({ round, totalRounds, rows, onNext }) {
  const content = '<div class="win-stats">' + statRowsHtml(rows) + '</div>'
  let advanced = false
  const advance = () => {
    if (advanced) return
    advanced = true
    onNext()
  }
  new Modal({
    title: 'Round ' + round + ' of ' + totalRounds + ' complete',
    content,
    actions: [{ label: 'Next Round', className: 'primary', handler: advance }],
    onClose: advance,
    closeOnOverlay: false,
    closeOnEscape: false
  }).open()
}
