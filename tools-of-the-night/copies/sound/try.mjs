export default [
  { name: 'title', play: async h => { await h.run(1); await h.go(); await h.run(1.5) } },
  { name: 'street', at: 'at=65-variables', play: async h => { await h.run(0.6); await h.go(); await h.run(0.5); await h.down('ArrowLeft'); await h.run(1.2); await h.up('ArrowLeft'); await h.run(0.5) } },
]
