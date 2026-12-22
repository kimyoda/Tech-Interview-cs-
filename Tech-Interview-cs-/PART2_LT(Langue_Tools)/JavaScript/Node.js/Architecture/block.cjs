// block.cjs
const start = performance.now();
const at = () => `${Math.round(performance.now() - start)}ms`;

// 방 B: 50ms 뒤에 입력을 처리하고 싶음
setTimeout(() => console.log("방 B 입력 처리", at()), 50);

// 방 A: 300ms 걸리는 전투 계산 (async를 붙여도 결과는 같다)
async function battleInRoomA() {
  const end = performance.now() + 300;
  while (performance.now() < end) {}
  console.log("방 A 계산 끝", at());
}
battleInRoomA();
