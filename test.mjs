import test from 'node:test'
import assert from 'node:assert/strict'
import {generate} from './public/generate.mjs'
const make = changes => generate({zone:'Example.Org.',host:'@',ttl:'3600',regular:['letsencrypt.org'],wildcard:'inherit',report:'',...changes})
test('absolute root and implicit wildcard',()=>assert.equal(make().bind,'example.org. 3600 IN CAA 0 issue "letsencrypt.org"'))
test('dedupe, relative name, separate wildcard, mail report',()=>{
  const out = make({host:'Shop',regular:['pki.goog','PKI.GOOG.','sectigo.com'],wildcard:['ssl.com'],report:'mailto:a@example.org'})
  assert.equal(out.rows.length,4)
  assert.match(out.bind,/shop.example.org. 3600 IN CAA 0 issuewild "ssl.com"/)
  assert.ok(out.provider.endsWith('shop\tCAA\t3600\t0\tiodef\tmailto:a@example.org'))
})
test('explicit deny and HTTPS',()=>assert.deepEqual(make({regular:'deny',wildcard:'deny',report:'https://ca.example.org/report'}).rows.map(x=>x.value),[';',';','https://ca.example.org/report']))
for(const [field,bad] of Object.entries({
  zone:['a','https://example.org','127.0.0.1','a..org','a'.repeat(64)+'.com'],
  host:['*.bad','x.example.org','-invalid','www.','', 'bad\nname'],
  regular:[[],[';'],['bad.test"'],['bad.test; foo=1']],wildcard:[[],[';']],
  ttl:['0','1e5','2147483648','-2','1.2'],
  report:['http://ca.example.org','mailto:.x@example.org','mailto:x@example.com\nbad','https://user@example.org','https://a.b@host.org','https://a.b/"','https://a.b/%0A','javascript:alert(1)']
})) for(const value of bad) test('reject '+field+' '+JSON.stringify(value),()=>assert.throws(()=>make({[field]:value})))
