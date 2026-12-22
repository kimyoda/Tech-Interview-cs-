// race.cjs
const { setTimeout: sleep } = require("node:timers/promises");

let gold = 100;
const read = async () => {
  await sleep(10);
  return gold;
};

const write = async (value) => {
  await sleep(10);
  gold = value;
};

async function addGold(amount) {
  const current = await read();
  await write(current + amount);
}

// 같은 key의 작업을 한 줄로 세우는 직렬화 큐
const tails = new Map();
function serialize(key, task) {
  const run = (tails.get(key) ?? Promise.resolve()).then(task);
  const tail = run
    .catch(() => {})
    .finally(() => {
      if (tails.get(key) === tail) {
        tails.delete(key);
      }
    });
  tails.set(key, tail);
  return run;
}

(async () => {
  await Promise.all([addGold(50), addGold(50)]);
  console.log("직렬화 없음:", gold); // 150 (50이 사라짐)

  gold = 100;
  await Promise.all([
    serialize("acc-1", () => addGold(50)),
    serialize("acc-1", () => addGold(50)),
  ]);
  console.log("직렬화 있음:", gold); // 200
})();
