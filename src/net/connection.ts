/**
 * The browser's own connection, with two habits added.
 *
 * It says when it is taking too long. Browsers go on trying for almost half a minute,
 * and two people who are both looking at "waiting" deserve to hear sooner that they did
 * find each other and that it is the network.
 *
 * And it says "the channel is open" only once the page can see the answer that opened it.
 * On a busy laptop those two can arrive the wrong way round. Trystero compares
 * fingerprints the moment the channel opens, would find no answer to compare with, and
 * would hang up on a perfectly good connection.
 */

/** They answered, so they are there. No connection this long after that, and something is in the way. */
const KNOCKING = 10_000

export function connections(tooLong: () => void): typeof RTCPeerConnection {
  return class extends RTCPeerConnection {
    constructor(config?: RTCConfiguration) {
      super(config)
      this.addEventListener('signalingstatechange', () => {
        // Stable again: an offer went one way and an answer the other.
        if (this.signalingState !== 'stable') return
        setTimeout(() => { if (['new', 'connecting', 'failed'].includes(this.connectionState)) tooLong() }, KNOCKING)
      })
    }

    override createDataChannel(label: string, options?: RTCDataChannelInit): RTCDataChannel {
      const channel = super.createDataChannel(label, options)
      // First in line, so whoever listens later hears nothing until the answer is there.
      channel.addEventListener('open', event => {
        if (this.remoteDescription) return
        event.stopImmediatePropagation()
        const tell = () => {
          if (!this.remoteDescription) return
          this.removeEventListener('signalingstatechange', tell)
          channel.dispatchEvent(new Event('open'))
        }
        this.addEventListener('signalingstatechange', tell)
      })
      return channel
    }
  }
}
