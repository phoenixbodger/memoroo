/**
 * Simon Board Component
 */
import { SimonPad } from './SimonPad.js'
import { SIMON_COLORS } from './constants.js'

export class SimonBoard {
  constructor(onPadClick) {
    this.onPadClick = onPadClick
    this.pads = []
    this.container = null
  }

  render() {
    this.container = document.createElement('div')
    this.container.className = 'simon-board'
    this.container.setAttribute('role', 'grid')
    this.container.setAttribute('aria-label', 'Simon game pads')
    
    this.pads.forEach(pad => pad.destroy())
    this.pads = []

    SIMON_COLORS.forEach(colorData => {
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

  setDisabled(disabled) {
    this.pads.forEach(pad => pad.setDisabled(disabled))
  }

  destroy() {
    this.pads.forEach(pad => pad.destroy())
    this.pads = []
    this.container?.remove()
    this.container = null
  }
}