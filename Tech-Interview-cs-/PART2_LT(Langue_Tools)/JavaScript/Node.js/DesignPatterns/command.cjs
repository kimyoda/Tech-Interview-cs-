// command.cjs
const expire = (store, holdId) => ({
  execute: () => store.releaseIfCurrent(holdId),
});
const seat = {
  current: "hold-2",
  releaseIfCurrent(id) {
    if (this.current !== id) {
      return "STALE";
    }
    this.current = null;
    return "RELEASED";
  },
};
const queue = [expire(seat, "hold-1"), expire(seat, "hold-2")];
console.log(queue.map((command) => command.execute()));
