/**
 * Web Audio API sound manager - synthetic tones, no external files
 */
class AudioManager {
  constructor() {
    this.ctx = null
    this.enabled = true
    this.masterGain = null
    this.sounds = {}
  }

  init() {
    if (this.ctx) return
    this.ctx = new (window.AudioContext || window.webkitAudioContext)()
    this.masterGain = this.ctx.createGain()
    this.masterGain.connect(this.ctx.destination)
    this.masterGain.gain.value = 0.3
    this._createSounds()
  }

  _createSounds() {
    // Click/tap sound
    this.sounds.click = () => this._playTone(800, 0.05, 'square', 0.1)
    // Match success
    this.sounds.match = () => this._playChord([523.25, 659.25, 783.99], 0.3, 'sine', 0.15)
    // Mismatch/error
    this.sounds.error = () => this._playTone(200, 0.2, 'sawtooth', 0.1)
    // Level up / win
    this.sounds.win = () => this._playArpeggio([523.25, 659.25, 783.99, 1046.5], 0.1, 'sine', 0.15)
    // Simon pad tones (C major pentatonic)
    this.sounds.simon = [
      () => this._playTone(523.25, 0.3, 'sine', 0.2),   // C5
      () => this._playTone(659.25, 0.3, 'sine', 0.2),   // E5
      () => this._playTone(783.99, 0.3, 'sine', 0.2),   // G5
      () => this._playTone(1046.5, 0.3, 'sine', 0.2)    // C6
    ]
    // Card flip
    this.sounds.flip = () => this._playTone(1200, 0.03, 'sine', 0.05)
    // Curtain/wipe
    this.sounds.curtain = () => this._playNoise(0.2, 0.1)
  }

  _playTone(freq, duration, type = 'sine', volume = 1) {
    if (!this.enabled || !this.ctx) return
    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    osc.type = type
    osc.frequency.value = freq
    gain.gain.value = volume
    osc.connect(gain)
    gain.connect(this.masterGain)
    const now = this.ctx.currentTime
    gain.gain.setValueAtTime(volume, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration)
    osc.start(now)
    osc.stop(now + duration)
  }

  _playChord(freqs, duration, type, volume) {
    freqs.forEach(f => this._playTone(f, duration, type, volume / freqs.length))
  }

  _playArpeggio(freqs, noteDuration, type, volume) {
    freqs.forEach((f, i) => {
      setTimeout(() => this._playTone(f, noteDuration * 2, type, volume), i * noteDuration * 1000)
    })
  }

  _playNoise(duration, volume) {
    if (!this.enabled || !this.ctx) return
    const bufferSize = this.ctx.sampleRate * duration
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1
    }
    const source = this.ctx.createBufferSource()
    const gain = this.ctx.createGain()
    source.buffer = buffer
    gain.gain.value = volume
    source.connect(gain)
    gain.connect(this.masterGain)
    const now = this.ctx.currentTime
    gain.gain.setValueAtTime(volume, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration)
    source.start(now)
    source.stop(now + duration)
  }

  play(soundName) {
    if (!this.enabled) return
    if (!this.ctx) this.init()
    if (this.ctx.state === 'suspended') this.ctx.resume()
    const sound = this.sounds[soundName]
    if (sound) sound()
  }

  playSimonPad(index) {
    if (!this.enabled) return
    if (!this.ctx) this.init()
    if (this.ctx.state === 'suspended') this.ctx.resume()
    const sound = this.sounds.simon[index]
    if (sound) sound()
  }

  setEnabled(enabled) {
    this.enabled = enabled
  }

  setVolume(volume) {
    if (this.masterGain) {
      this.masterGain.gain.value = Math.max(0, Math.min(1, volume))
    }
  }

  isEnabled() {
    return this.enabled
  }
}

export const audio = new AudioManager()

// Auto-initialize on first user interaction
function initOnInteraction() {
  audio.init()
  document.removeEventListener('click', initOnInteraction)
  document.removeEventListener('keydown', initOnInteraction)
}
document.addEventListener('click', initOnInteraction)
document.addEventListener('keydown', initOnInteraction)