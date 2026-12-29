const B = require('../').Buffer
const test = require('tape')

test('base64: ignore whitespace', function (t) {
  const text = '\n   YW9ldQ==  '
  const buf = new B(text, 'base64')
  t.equal(buf.toString(), 'aoeu')
  t.end()
})

test('base64: strings without padding', function (t) {
  t.equal((new B('YW9ldQ', 'base64').toString()), 'aoeu')
  t.end()
})

test('base64: newline in utf8 -- should not be an issue', function (t) {
  t.equal(
    new B('LS0tCnRpdGxlOiBUaHJlZSBkYXNoZXMgbWFya3MgdGhlIHNwb3QKdGFnczoK', 'base64').toString('utf8'),
    '---\ntitle: Three dashes marks the spot\ntags:\n'
  )
  t.end()
})

test('base64: newline in base64 -- should get stripped', function (t) {
  t.equal(
    new B('LS0tCnRpdGxlOiBUaHJlZSBkYXNoZXMgbWFya3MgdGhlIHNwb3QKdGFnczoK\nICAtIHlhbWwKICAtIGZyb250LW1hdHRlcgogIC0gZGFzaGVzCmV4cGFuZWQt', 'base64').toString('utf8'),
    '---\ntitle: Three dashes marks the spot\ntags:\n  - yaml\n  - front-matter\n  - dashes\nexpaned-'
  )
  t.end()
})

test('base64: tab characters in base64 - should get stripped', function (t) {
  t.equal(
    new B('LS0tCnRpdGxlOiBUaHJlZSBkYXNoZXMgbWFya3MgdGhlIHNwb3QKdGFnczoK\t\t\t\tICAtIHlhbWwKICAtIGZyb250LW1hdHRlcgogIC0gZGFzaGVzCmV4cGFuZWQt', 'base64').toString('utf8'),
    '---\ntitle: Three dashes marks the spot\ntags:\n  - yaml\n  - front-matter\n  - dashes\nexpaned-'
  )
  t.end()
})

test('base64: invalid non-alphanumeric characters -- should be stripped', function (t) {
  t.equal(
    new B('!"#$%&\'()*,.:;<=>?@[\\]^`{|}~', 'base64').toString('utf8'),
    ''
  )
  t.end()
})

test('base64: high byte', function (t) {
  const highByte = B.from([128])
  t.deepEqual(
    B.alloc(1, highByte.toString('base64'), 'base64'),
    highByte
  )
  t.end()
})

test('base64url: encoding', function (t) {
  t.equal(B.isEncoding('base64url'), true)
  t.equal(B.from('Hello, world!', 'utf8').toString('base64url'), 'SGVsbG8sIHdvcmxkIQ')
  t.equal(B.from([251, 255]).toString('base64url'), '-_8')
  t.equal(B.from([255]).toString('base64url'), '_w')
  t.end()
})

test('base64url: decoding', function (t) {
  t.deepEqual(B.from('SGVsbG8sIHdvcmxkIQ', 'base64url'), B.from('Hello, world!'))
  t.deepEqual(B.from('-_8', 'base64url'), B.from([251, 255]))
  t.deepEqual(B.from('-_8=', 'base64url'), B.from([251, 255]))
  t.equal(B.byteLength('-_8', 'base64url'), 2)
  const buf = B.alloc(2)
  t.equal(buf.write('-_8', 'base64url'), 2)
  t.deepEqual(buf, B.from([251, 255]))
  t.end()
})
