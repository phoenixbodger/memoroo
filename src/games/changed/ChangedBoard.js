/**
 * What Changed? Board Component
 */
import { ChangedTile } from './ChangedTile.js'

export class ChangedBoard {
  constructor(onTileClick) {
    this.onTileClick = onTileClick
    this.tiles = []
    this.container = null
  }

  render(tilesData, config = {}) {
    this.tiles.forEach(tile => tile.destroy())
    this.tiles = []

    // Grid shape is driven by the chosen columns/rows so non-square boards
    // (e.g. 5×2) lay out correctly.
    const cols = config.cols || Math.max(1, Math.round(Math.sqrt(tilesData.length) || 1))
    const rows = config.rows || Math.max(1, Math.ceil((tilesData.length || cols) / cols))

    this.container = document.createElement('div')
    this.container.className = 'changed-board'
    this.container.style.gridTemplateColumns = `repeat(${cols}, 1fr)`
    this.container.style.setProperty('--cols', cols)
    // Fit the board to BOTH the width and height of the board area.
    this.container.style.width = `min(100cqw, calc(100cqh * ${cols} / ${rows}))`
    this.container.setAttribute('role', 'grid')
    this.container.setAttribute('aria-label', 'Game board')
    
    tilesData.forEach((tileData, index) => {
      const tile = new ChangedTile(tileData, index, this.onTileClick)
      this.tiles.push(tile)
      this.container.appendChild(tile.render())
    })
    
    return this.container
  }

  getTile(index) {
    return this.tiles[index]
  }

  openAllCurtains() {
    this.tiles.forEach(tile => tile.openCurtain())
  }

  closeAllCurtains() {
    this.tiles.forEach(tile => tile.closeCurtain())
  }

  setAllDisabled(disabled) {
    this.tiles.forEach(tile => tile.setDisabled(disabled))
  }

  resetSelection() {
    this.tiles.forEach(tile => tile.setSelected(false))
  }

  resetChanged() {
    this.tiles.forEach(tile => tile.setChanged(false))
  }

  destroy() {
    this.tiles.forEach(tile => tile.destroy())
    this.tiles = []
    this.container?.remove()
    this.container = null
  }
}