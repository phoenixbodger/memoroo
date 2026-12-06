/**
 * Memory Matrix Board Component
 */
import { MatrixTile } from './MatrixTile.js'

export class MatrixBoard {
  constructor(onTileClick) {
    this.onTileClick = onTileClick
    this.tiles = []
    this.container = null
    this.size = 3
  }

  render(size) {
    this.size = size
    this.tiles.forEach(tile => tile.destroy())
    this.tiles = []
    
    this.container = document.createElement('div')
    this.container.className = 'matrix-board'
    this.container.style.gridTemplateColumns = `repeat(${size}, 1fr)`
    this.container.setAttribute('role', 'grid')
    this.container.setAttribute('aria-label', 'Memory matrix grid')
    
    const total = size * size
    for (let i = 0; i < total; i++) {
      const tile = new MatrixTile(i, this.onTileClick)
      this.tiles.push(tile)
      this.container.appendChild(tile.render())
    }
    
    return this.container
  }

  getTile(index) {
    return this.tiles[index]
  }

  showPattern(patternIndices) {
    patternIndices.forEach(index => {
      const tile = this.tiles[index]
      if (tile) tile.setState('lit')
    })
  }

  clearPattern() {
    this.tiles.forEach(tile => {
      if (tile.state === 'lit') tile.setState('default')
    })
  }

  setTileState(index, state) {
    this.tiles[index]?.setState(state)
  }

  setAllDisabled(disabled) {
    this.tiles.forEach(tile => tile.setDisabled(disabled))
  }

  reset() {
    this.tiles.forEach(tile => tile.setState('default'))
  }

  destroy() {
    this.tiles.forEach(tile => tile.destroy())
    this.tiles = []
    this.container?.remove()
    this.container = null
  }
}