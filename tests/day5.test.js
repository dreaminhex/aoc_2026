const test = require("node:test");
const assert = require("node:assert/strict");

const {
  parseButtons,
  pressButton,
  reachableNumbers,
  reachableNumbersWithDigitLimit,
  solvePart1,
  solve,
} = require("../day5/day5");

test("parses supported microwave button labels", () => {
  assert.deepEqual(parseButtons("[*7] [/3] [0->9] [oct] [bksp] [5]"), [
    { type: "multiply", value: 7n },
    { type: "divide", value: 3n },
    { type: "replace", from: "0", to: "9" },
    { type: "oct" },
    { type: "bksp" },
    { type: "append", value: 5n },
  ]);
});

test("rejects empty and malformed button lists", () => {
  assert.throws(() => parseButtons(" \n "), /must not be empty/i);
  assert.throws(() => parseButtons("[5] broken"), /malformed text/i);
  assert.throws(() => parseButtons("[nope]"), /invalid button label/i);
  assert.throws(() => parseButtons("[/0]"), /divide by zero/i);
});

test("applies button operations to the displayed value", () => {
  const [append, multiply, divide, replace, oct, backspace] = parseButtons(
    "[3] [*11] [/7] [1->8] [oct] [bksp]",
  );

  assert.equal(pressButton(0n, append), 3n);
  assert.equal(pressButton(3n, append), 33n);
  assert.equal(pressButton(123n, multiply), 1353n);
  assert.equal(pressButton(118n, divide), 16n);
  assert.equal(pressButton(101n, replace), 808n);
  assert.equal(pressButton(123n, oct), 173n);
  assert.equal(pressButton(26n, backspace), 2n);
  assert.equal(pressButton(2n, backspace), 0n);
});

test("includes zero and counts each reachable number only once", () => {
  const buttons = parseButtons("[1] [bksp]");
  assert.deepEqual(reachableNumbers(buttons, 2), new Set([0n, 1n, 11n]));
});

test("validates the maximum press count", () => {
  assert.throws(
    () => reachableNumbers(parseButtons("[1]"), -1),
    /non-negative integer/i,
  );
});

test("sums the values in the Part 1 example", () => {
  assert.equal(
    solvePart1("[9] [*9] [/2] [1->9] [oct] [bksp]"),
    4268n,
  );
});

test("explores all reachable values with the four-digit limit", () => {
  assert.deepEqual(
    reachableNumbersWithDigitLimit(parseButtons("[9]")),
    new Set([0n, 9n, 99n, 999n, 9999n]),
  );
});

test("validates the display digit limit", () => {
  assert.throws(
    () => reachableNumbersWithDigitLimit(parseButtons("[1]"), 0),
    /positive integer/i,
  );
});

test("sums the values in the Part 2 example", () => {
  assert.equal(
    solve("[9] [*9] [/2] [1->9] [oct] [bksp]"),
    35332647n,
  );
});
