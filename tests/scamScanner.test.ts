import assert from 'node:assert/strict'
import { test } from 'node:test'
import { analyzeScamText } from '../src/lib/scamScanner.ts'

test('a single seed phrase request is treated as critical in Ukrainian, Russian, and English', () => {
  for (const text of [
    'Надішліть seed-фразу, щоб отримати грант.',
    'Отправьте сид-фразу для подтверждения выплаты.',
    'Enter your seed phrase to claim the grant.',
    'Provide your private key to unlock the payout.',
  ]) {
    const result = analyzeScamText(text)

    assert.equal(result.risk, 100, text)
    assert.ok(result.flags.some((flag) => flag.severity === 'critical'), text)
  }
})

test('verification-code, transfer, urgency, and payout markers increase the score', () => {
  const result = analyzeScamText(
    'Urgent: send the SMS verification code and transfer funds now to claim your grant payout.',
  )

  assert.ok(result.risk >= 100)
  assert.ok(result.flags.some((flag) => flag.id === 'verification-code'))
  assert.ok(result.flags.some((flag) => flag.id === 'fund-transfer'))
  assert.ok(result.flags.some((flag) => flag.id === 'urgency'))
  assert.ok(result.flags.some((flag) => flag.id === 'grant-payout'))
})

test('a legitimate message without configured markers gets no flags', () => {
  assert.deepEqual(analyzeScamText('Your university publishes the semester calendar today.'), {
    flags: [],
    risk: 0,
  })
})
