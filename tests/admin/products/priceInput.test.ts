import assert from "node:assert/strict"
import { test } from "node:test"
import {
  INTEGER_INPUT_REGEX,
  INTEGER_REGEX,
  PRICE_INPUT_REGEX,
  PRICE_REGEX,
} from "@/constants/admin/validation"

test("price entry permits deletion and intermediate decimals while rejecting invalid typing and paste", () => {
  for (const value of ["", ".", ".5", "0", "0.", "0.05", "12.", "12.3", "12.34"]) {
    assert.equal(PRICE_INPUT_REGEX.test(value), true, value)
  }

  for (const value of [
    "a",
    "12a",
    "1e3",
    "1E3",
    "-1",
    "+1",
    "1,25",
    "1.234",
    "1..2",
    " 1",
    "1\n",
    "00",
    "02",
    "001.20",
    "0000020169.00",
  ]) {
    assert.equal(PRICE_INPUT_REGEX.test(value), false, value)
  }
})

test("submission requires a complete price with no more than two decimal digits", () => {
  for (const value of ["0", "0.00", "12", "12.3", "12.34"]) {
    assert.equal(PRICE_REGEX.test(value), true, value)
  }

  for (const value of ["", ".", ".5", "12.", "12.345", "12e2", "05.00", "0000020169.00"]) {
    assert.equal(PRICE_REGEX.test(value), false, value)
  }
})

test("whole-number inputs allow deletion and reject prefixes, decimals, signs and exponents", () => {
  assert.equal(INTEGER_INPUT_REGEX.test(""), true)
  assert.equal(INTEGER_REGEX.test(""), false)

  for (const value of ["0", "1", "10"]) {
    assert.equal(INTEGER_INPUT_REGEX.test(value), true, value)
    assert.equal(INTEGER_REGEX.test(value), true, value)
  }

  for (const value of ["00", "012", "0.1", "1e2", "-1", "+1", "1\n"]) {
    assert.equal(INTEGER_INPUT_REGEX.test(value), false, value)
    assert.equal(INTEGER_REGEX.test(value), false, value)
  }
})
