for (const q of process.argv.slice(2)) { await new Promise(r => setTimeout(r, 2500))
  const r = await fetch(`https://commons.wikimedia.org/w/api.php?action=query&list=allcategories&acprefix=${encodeURIComponent(q)}&aclimit=25&acprop=size&format=json`, { headers: { 'user-agent': 'photo-sheet/1.0' } }).then(r => r.json()).catch(e => ({ error: e.message }))
  console.log('#', q, (r.query?.allcategories ?? []).map(c => `${c['*']} (${c.files})`).join(' | ') || JSON.stringify(r.error))
}
