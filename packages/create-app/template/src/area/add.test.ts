import { describe, expect, it } from 'vitest'

import { add } from './add'

describe('add', () => {
  it('adds two numbers', () => {
    expect(add(2, 2)).toBe(4)
  })

  it('adds negative numbers', () => {
    expect(add(-2, 3)).toBe(1)
  })

  it('returns the other number when adding zero', () => {
    expect(add(0, 5)).toBe(5)
  })
})
