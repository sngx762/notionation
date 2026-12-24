import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  addDays, diffDays, daysInclusive, getMonthGrid
} from '../lib/dates.js'

test('addDays handles month/year boundaries', () => {
  assert.equal(addDays('2024-01-31', 1), '2024-02-01')
  assert.equal(addDays('2024-03-01', -1), '2024-02-29')
  assert.equal(addDays('2023-03-01', -1), '2023-02-28')
  assert.equal(addDays('2024-12-31', 1), '2025-01-01')
})

test('diffDays', () => {
  assert.equal(diffDays('2024-01-02', '2024-01-01'), 1)
  assert.equal(diffDays('2024-01-01', '2024-01-02'), -1)
  assert.equal(diffDays('2024-01-01', '2024-01-01'), 0)
})

test('daysInclusive', () => {
  assert.equal(daysInclusive('2024-01-01', '2024-01-01'), 1)
  assert.equal(daysInclusive('2024-01-01', '2024-01-03'), 3)
  assert.equal(daysInclusive('2024-01-01', '2024-01-31'), 31)
})

test('getMonthGrid starts on Monday and covers the month', () => {
  const jan = getMonthGrid(2024, 1)
  assert.equal(jan[0][0], '2024-01-01')
  assert.equal(jan[0][6], '2024-01-07')
  assert.equal(jan.length, 5)

  const feb = getMonthGrid(2024, 2)
  assert.equal(feb[0][0], '2024-01-29')
  assert.equal(feb[0][6], '2024-02-04')
  assert.equal(feb.length, 5)

  const sep = getMonthGrid(2024, 9)
  assert.equal(sep[0][0], '2024-08-26')
  assert.equal(sep.length, 6)
})