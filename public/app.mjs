import {generate} from './generate.mjs'
const el = id => document.getElementById(id)
const value = id => el(id).value
for (const id of ['issuers','wildIssuers']) {
  const box = el(id)
  for (const [name, domain] of [["Let's Encrypt","letsencrypt.org"],["Google Trust Services","pki.goog"],["Sectigo","sectigo.com"],["SSL.com","ssl.com"]]) {
    const label = document.createElement('label')
    const check = document.createElement('input')
    check.type = 'checkbox'
    check.value = domain
    check.checked = domain === 'letsencrypt.org' && id === 'issuers'
    label.append(check, name)
    box.append(label)
  }
  const custom = document.createElement('input')
  custom.placeholder = 'Custom CA domain (optional)'
  custom.setAttribute('aria-label', id === 'issuers' ? 'Custom standard CA' : 'Custom wildcard CA')
  box.append(custom)
}
function selection(mode,id) {
  const box = el(id)
  box.hidden = mode !== 'allow'
  if (box.hidden) return mode
  const domains = [...box.querySelectorAll(':checked')].map(c => c.value)
  const extra = box.lastElementChild.value.trim()
  if (extra) domains.push(extra)
  return domains
}
let format = 'bind'
function update() {
  const regular = selection(value('regular'),'issuers')
  const wildcard = selection(value('wildcard'),'wildIssuers')
  for (const id of ['bind','provider']) el(id).setAttribute('aria-pressed', String(format === id))
  for (const id of ['count','result','hint','effect','status']) el(id).textContent = ''
  el('copy').disabled = true
  try {
    const data = generate({zone:value('zone'),host:value('host'),ttl:value('ttl'),regular,wildcard,report:value('report')})
    el('result').textContent = data[format]
    el('count').textContent = data.rows.length + (data.rows.length === 1 ? ' record' : ' records')
    el('hint').textContent = format === 'bind' ? 'Absolute names with trailing dots. Keep the quotes in BIND.' : 'Tab-separated columns. Enter one row per record. Use unquoted values for separate fields. Some hosts use a blank name for @.'
    el('effect').textContent = 'Standard certificates ' + (regular === 'deny' ? 'blocked.' : 'limited to selected issuers.') +
      ' Wildcards ' + ({inherit:'follow this policy.',deny:'blocked.',allow:'use their own list.'})[value('wildcard')]
    el('copy').disabled = false
  } catch (e) { el('status').textContent = e.message }
}
document.querySelector('form').oninput = update
document.querySelector('form').onsubmit = e => e.preventDefault()
for (const id of ['bind','provider']) el(id).onclick = () => { format = id; update() }
el('copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(el('result').textContent)
    el('status').textContent = 'Copied to clipboard.'
  } catch {
    const range = document.createRange()
    range.selectNodeContents(el('result'))
    getSelection().removeAllRanges()
    getSelection().addRange(range)
    el('status').textContent = 'Text selected. Use your device’s Copy command.'
  }
}
update()
