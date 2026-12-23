/**
 * Paper sounds for the magazine reader. Both are public domain (CC0) recordings, trimmed:
 * - page-turn.mp3: "Turning over a Page" by adammusic18, https://freesound.org/s/208877/
 * - corner-lift.mp3: "Turned page" by MBPL, https://freesound.org/s/667180/
 */
const SOUNDS = {
  turn: { url: "/sounds/page-turn.mp3", volume: 0.55 },
  lift: { url: "/sounds/corner-lift.mp3", volume: 0.4 },
}

const UNLOCKING = ["pointerdown", "pointerup", "keydown"] as const
const MUTED_KEY = "magazine-muted"

export class FlipbookSounds {
  private context: AudioContext | null = null
  private readonly buffers = new Map<keyof typeof SOUNDS, AudioBuffer>()
  private isMuted: boolean

  constructor() {
    this.isMuted = readMuted()
    void this.load()
    // Browsers keep a page silent until its first click, tap or key press. Listen ahead of
    // everything else, so that first one can already be heard.
    for (const event of UNLOCKING) window.addEventListener(event, this.unlock, true)
    if (navigator.userActivation?.hasBeenActive) this.unlock()
  }

  get muted(): boolean {
    return this.isMuted
  }

  set muted(muted: boolean) {
    this.isMuted = muted
    try {
      localStorage.setItem(MUTED_KEY, muted ? "1" : "0")
    } catch {
      // Storage can be blocked. The choice then lasts until the page closes.
    }
  }

  play(name: keyof typeof SOUNDS): void {
    const { context } = this
    if (this.isMuted || !context) return
    if (context.state === "running") {
      this.start(context, name)
      return
    }
    // The very click that turns the page is also the one that allows sound. Give it a moment.
    const asked = performance.now()
    void context.resume().then(
      () => performance.now() - asked < 200 && this.start(context, name),
      () => {},
    )
  }

  private start(context: AudioContext, name: keyof typeof SOUNDS): void {
    const buffer = this.buffers.get(name)
    if (!buffer) return
    const source = context.createBufferSource()
    source.buffer = buffer
    const gain = context.createGain()
    gain.gain.value = SOUNDS[name].volume
    source.connect(gain).connect(context.destination)
    source.start()
  }

  destroy(): void {
    for (const event of UNLOCKING) window.removeEventListener(event, this.unlock, true)
    void this.context?.close().catch(() => {})
    this.context = null
  }

  private unlock = (): void => {
    if (!this.context) {
      if (typeof AudioContext === "undefined") return
      this.context = new AudioContext()
    }
    if (this.context.state !== "running") void this.context.resume().catch(() => {})
  }

  private async load(): Promise<void> {
    if (typeof OfflineAudioContext === "undefined") return
    // Decodes without playing, which needs nobody's permission.
    const decoder = new OfflineAudioContext(1, 1, 44100)
    await Promise.all(
      (Object.keys(SOUNDS) as (keyof typeof SOUNDS)[]).map(async (name) => {
        try {
          const response = await fetch(SOUNDS[name].url)
          if (response.ok) this.buffers.set(name, await decoder.decodeAudioData(await response.arrayBuffer()))
        } catch {
          // A magazine reads fine without its sounds.
        }
      }),
    )
  }
}

function readMuted(): boolean {
  try {
    return localStorage.getItem(MUTED_KEY) === "1"
  } catch {
    return false
  }
}
