import assert from 'node:assert/strict'
import { test } from 'node:test'
import { asUniversityEmail, firstSignInStep } from '../lib/auth-identifier.ts'

test('university IDs become Qassim University email addresses', () => {
  assert.equal(asUniversityEmail(' 442106350 '), '442106350@qu.edu.sa')
  assert.equal(asUniversityEmail('44210635'), null)
  assert.equal(asUniversityEmail('4421063500'), null)
})

test('email addresses and non-digit IDs cannot enter the university flow', () => {
  assert.equal(asUniversityEmail('student@qu.edu.sa'), null)
  assert.equal(asUniversityEmail('name@example.com'), null)
  assert.equal(asUniversityEmail('44210635x'), null)
})

test('a lost connection is not taken for an account that needs another sign-in method', () => {
  assert.equal(firstSignInStep({ supportedFirstFactors: [] }), 'no-response')
  assert.equal(firstSignInStep({ id: 'sia_1', supportedFirstFactors: [{ strategy: 'oauth_google' }] }), 'unsupported')
  assert.equal(firstSignInStep({ id: 'sia_1', supportedFirstFactors: [{ strategy: 'email_code' }, { strategy: 'password' }] }), 'password')
  assert.equal(firstSignInStep({ id: 'sia_1', supportedFirstFactors: [{ strategy: 'email_code' }] }), 'email_code')
})
