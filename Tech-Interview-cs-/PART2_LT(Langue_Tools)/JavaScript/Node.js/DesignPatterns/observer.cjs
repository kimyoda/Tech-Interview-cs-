// observer.cjs - 확정 사건을 여러 곳에서 구독한다
const { EventEmitter } = require("node:events");
const events = new EventEmitter();

// emit은 리스너를 등록 순서대로 동기 호출
// 한 리스너의 실패가 다음 리스너를 막지 않도록 감싼다
function subscribe(name, listener) {
  events.on(name, async (payload) => {
    try {
      await listener(payload);
    } catch (err) {
      console.log("리스너 실패:", err.message);
    }
  });
}

subscribe("reservation.confirmed", () => {
  throw new Error("통계 집계 오류");
});
subscribe("reservation.confirmed", ({ userId }) =>
  console.log("화면 갱신", userId),
);

events.emit("reservation.confirmed", { userId: "u1" });
console.log("emit 이후");
