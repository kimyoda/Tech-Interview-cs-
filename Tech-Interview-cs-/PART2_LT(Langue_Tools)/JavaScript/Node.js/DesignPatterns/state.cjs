// state.cjs - 요청된 동작을 현재 상태 객체에 위임
const closed = { act: (_event, _expired) => closed };
const confirmed = { act: (_event, _expired) => confirmed };
const held = {
  act(event, expired) {
    if (expired) {
      return closed;
    }
    return event === "confirm" ? confirmed : held;
  },
};

function reservation() {
  let state = held;
  return (event, expired) => {
    state = state.act(event, expired);
    return state === held
      ? "HELD"
      : state === confirmed
        ? "CONFIRMED"
        : "EXPIRED";
  };
}

const first = reservation();
const second = reservation();
console.log(first("confirm", false), first("expire", true));
console.log(second("expire", false), first("confirm", true));
