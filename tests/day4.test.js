const test = require("node:test");
const assert = require("node:assert/strict");

const {
  parseBarcodes,
  parseBarcode,
  minimumInstructions,
  solvePart1,
  solve,
} = require("../day4/day4");

test("parses Part 1 barcode rows and ignores blank lines", () => {
  assert.deepEqual(parseBarcodes(" ?rv \n\nrgbrgb\n"), ["?rv", "rgbrgb"]);
});

test("rejects empty Part 1 barcode lists", () => {
  assert.throws(() => parseBarcodes(" \n"), /must not be empty/i);
});

test("rejects invalid Part 1 barcode characters", () => {
  assert.throws(() => parseBarcodes("r?x"), /invalid character/i);
});

test("joins and validates the multiline Part 2 barcode", () => {
  assert.equal(parseBarcode("rro??\n?g\r\n?g???"), "rro???g?g???");
});

test("rejects empty and invalid Part 2 barcodes", () => {
  assert.throws(() => parseBarcode(" \r\n"), /invalid character/i);
  assert.throws(() => parseBarcode(""), /must not be empty/i);
});

test("finds the shortest repeating instructions for the examples", () => {
  assert.equal(minimumInstructions("rgbrgbrgbr"), 3);
  assert.equal(minimumInstructions("?rv"), 2);
  assert.equal(minimumInstructions("o??v???y"), 5);
  assert.equal(minimumInstructions("??bg?v??"), 4);
  assert.equal(minimumInstructions("??b?????"), 1);
  assert.equal(minimumInstructions("???"), 1);
});

test("solves the Part 1 example", () => {
  assert.equal(
    solvePart1("rgbrgbrgbr\n?rv\no??v???y\n??bg?v??\n??b?????\n???"),
    16,
  );
});

test("solves the multiline Part 2 example", () => {
  assert.equal(
    solve(
      "rro??\n?g\n?g???\n??r?????\n??g?\n??\nyy?v?o\n???v\nb?g??\n?y??v?or\n????r?o\n??\n?????\n?r??v?r",
    ),
    16,
  );
});

test("matches known colors across non-dividing periods", () => {
  assert.equal(minimumInstructions("r?rr?"), 1);
  assert.equal(minimumInstructions("r?vr"), 3);
});

test("rejects an empty barcode", () => {
  assert.throws(() => minimumInstructions(""), /must not be empty/i);
});

test("rejects invalid characters in a barcode", () => {
  assert.throws(() => minimumInstructions("r?x"), /invalid character/i);
});
