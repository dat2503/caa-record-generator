function domain(raw, label) {
  const name = raw.trim().replace(/\.$/, '')
  if (name.length > 253 || !name.includes('.') || /^\d+$/.test(name.split('.').at(-1)) ||
      !name.split('.').every(part => /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?$/.test(part))) {
    throw Error('Enter a full ' + label + ' domain using ASCII labels, without a scheme, wildcard or path.')
  }
  return name.toLowerCase()
}

function contact(raw) {
  const uri = raw.trim()
  if (uri.length > 255 || /[^a-zA-Z0-9._~+@:/?&=%#-]/.test(uri) || /%(?![0-9a-f]{2})|%0[ad]/i.test(uri)) {
    throw Error('Use a simple, URL-safe reporting address up to 255 characters.')
  }
  const mail = /^mailto:([a-zA-Z0-9_+.-]{1,64})@(.+)$/.exec(uri)
  if (mail && !/^\.|\.$|\.\./.test(mail[1]) && !mail[2].endsWith('.')) {
    return 'mailto:' + mail[1] + '@' + domain(mail[2], 'email')
  }
  const web = /^https:\/\/([^:/?#]+)(?::\d+)?(?:[/?].*)?$/.exec(uri)
  if (web && URL.canParse(uri) && !uri.includes('#') && !web[1].includes('@') && !web[1].includes('%')) {
    domain(web[1], 'reporting')
    return uri
  }
  throw Error('Use mailto:security@example.com or an HTTPS endpoint without credentials or fragments.')
}

export function generate({zone, host, ttl, regular, wildcard, report}) {
  const base = domain(zone, 'zone')
  const sub = host.trim().toLowerCase()
  if (!sub || sub.endsWith('.') || sub === base || sub.endsWith('.' + base)) {
    throw Error('Use @ for the apex or a relative host like shop.')
  }
  const owner = sub === '@' ? base : domain(sub + '.' + base, 'host')
  if (!/^[1-9]\d{0,9}$/.test(ttl) || Number(ttl) > 2147483647) throw Error('TTL must be 1 to 2147483647 whole seconds.')
  const rows = []
  function add(tag, value) { rows.push({host:sub, type:'CAA', ttl, flags:0, tag, value}) }
  function policy(tag, list) {
    if (list === 'deny') return add(tag, ';')
    if (!Array.isArray(list) || !list.length) throw Error('Select at least one issuer for ' + tag + ' or explicitly block issuance.')
    for (const ca of new Set(list.map(x => domain(x, 'CA identifier')))) add(tag, ca)
  }
  policy('issue', regular)
  if (wildcard !== 'inherit') policy('issuewild', wildcard)
  if (report.trim()) add('iodef', contact(report))
  return {rows, bind:rows.map(r => owner + '. ' + ttl + ' IN CAA 0 ' + r.tag + ' "' + r.value + '"').join('\n'),
    provider:['Name\tType\tTTL\tFlags\tTag\tValue', ...rows.map(r => Object.values(r).join('\t'))].join('\n')}
}

