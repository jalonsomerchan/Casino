// Fixed seed for repeatable analysis only. Does not feed the game.
let seed = 12345678;
function symbol() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return Math.floor((seed * 6) / 4294967296);
}
const prizes = [1, 1, 2, 2, 3, 5],
  grid = new Array(15);
const pay = (a, b, c) => (a === b && b === c ? prizes[a] : 0);
function score(a, b, c) {
  return (
    pay(grid[a], grid[b], grid[c]) +
    pay(grid[a + 1], grid[b + 1], grid[c + 1]) +
    pay(grid[a + 2], grid[b + 2], grid[c + 2]) +
    pay(grid[a], grid[b + 1], grid[c + 2]) +
    pay(grid[a + 2], grid[b + 1], grid[c])
  );
}
let best = 0,
  fixed = 0;
const rounds = 1000000;
for (let n = 0; n < rounds; n++) {
  for (let j = 0; j < 15; j++) grid[j] = symbol();
  const first = Math.max(score(2, 7, 12), score(1, 7, 12), score(0, 7, 12));
  fixed += first;
  best += Math.max(
    first,
    score(2, 6, 12),
    score(2, 5, 12),
    score(2, 7, 11),
    score(2, 7, 10),
    score(1, 6, 12),
    score(1, 7, 11),
    score(2, 6, 11),
  );
}
console.log({ fixed: fixed / rounds, fullInformation: best / rounds });
