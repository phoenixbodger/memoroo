/**
 * Simon Board Component
 */
import { SimonPad } from './SimonPad.js'
import { SIMON_COLORS } from './constants.js'

export class SimonBoard {
  constructor(onPadClick, size = 2) {
    this.onPadClick = onPadClick
    this.size = size
    this.padCount = size * size
    this.pads = []
    this.container = null
  }

  render() {
    this.container = document.createElement('div')
    this.container.className = 'simon-board'
    this.container.style.setProperty('--cols', String(this.size))
    this.container.setAttribute('role', 'grid')
    this.container.setAttribute('aria-label', 'Simon game pads')
    
    this.pads.forEach(pad => pad.destroy())
    this.pads = []

    SIMON_COLORS.slice(0, this.padCount).forEach(colorData => {
      const pad = new SimonPad(colorData, this.onPadClick)
      this.pads.push(pad)
      this.container.appendChild(pad.render())
    })

    return this.container
  }

  getPad(index) {
    return this.pads[index]
  }

  lightUpSequence(sequence, speed) {
    return new Promise(async (resolve) => {
      for (const index of sequence) {
        const pad = this.pads[index]
        if (pad) {
          await pad.lightUp(speed)
          await new Promise(r => setTimeout(r, speed / 2))
        }
      }
      resolve()
    })
  }

  setDisabled(disabled, dim = true) {
    this.pads.forEach(pad => pad.setDisabled(disabled, dim))
  }

  destroy() {
    this.pads.forEach(pad => pad.destroy())
    this.pads = []
    this.container?.remove()
    this.container = null
  }
}