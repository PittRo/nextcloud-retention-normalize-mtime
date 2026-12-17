const { test } = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const vm = require('node:vm')

function page(fetch) {
 const classes = new Set()
 const elements = {
  'retention-save-settings': { disabled: false, addEventListener(name, fn) { this.click = fn } },
  'retention-settings-msg': { textContent: '', hidden: false, classList: {
   add: (value) => classes.add(value), remove: (...values) => values.forEach(value => classes.delete(value)),
  } },
  'limit-to-group': { value: 'staff' }, 'limit-to-prefix': { value: '/Retention' },
 }
 vm.runInNewContext(readFileSync(__dirname + '/../js/admin.js', 'utf8'), {
  document: { readyState: 'complete', getElementById: id => elements[id] },
  OC: { generateUrl: path => '/index.php' + path, requestToken: 'csrf-token' },
  fetch, URLSearchParams, setTimeout, clearTimeout,
 })
 return { elements, classes }
}

test('saves both settings without global jQuery and sends CSRF token', async () => {
 const calls = []
 const { elements, classes } = page(async (url, options) => {
  calls.push({ url, options }); return { ok: true, json: async () => ({ status: 'success' }) }
 })
 await elements['retention-save-settings'].click()
 assert.equal(calls.length, 2)
 assert.deepEqual(calls.map(c => Object.fromEntries(c.options.body)), [
  { key: 'limit_to_group', value: 'staff' }, { key: 'limit_to_prefix', value: '/Retention' },
 ])
 for (const { url, options } of calls) {
  assert.equal(url, '/index.php/apps/retention-normalize-mtime/settings')
  assert.equal(options.headers.requesttoken, 'csrf-token')
  assert.equal(options.credentials, 'same-origin')
 }
 assert.ok(classes.has('success'))
 assert.equal(elements['retention-save-settings'].disabled, false)
})

for (const failure of ['http', 'application', 'network']) {
 test('reports ' + failure + ' failure and re-enables save', async () => {
  const { elements, classes } = page(async () => {
   if (failure === 'network') throw new Error('Offline')
   return { ok: failure !== 'http', status: 403, json: async () => ({ status: 'error', message: 'Rejected' }) }
  })
  await elements['retention-save-settings'].click()
  assert.ok(classes.has('error'))
  assert.ok(!classes.has('success'))
  assert.equal(elements['retention-save-settings'].disabled, false)
 })
}
