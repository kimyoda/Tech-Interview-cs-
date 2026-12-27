// repository.cjs
function memoryReservations() {
  const rows = new Map();
  const keyOf = (show, seat) => JSON.stringify([show, seat]);
  return {
    find(show, seat) {
      return rows.get(keyOf(show, seat)) ?? null;
    },
    async tryHold(show, seat, member) {
      const key = keyOf(show, seat);
      if (rows.has(key)) {
        return "TAKEN";
      }
      rows.set(key, Object.freeze({ show, seat, member }));
      return "HELD";
    },
  };
}

const reservations = memoryReservations();
Promise.all([
  reservations.tryHold("evening", "A-1", "u1"),
  reservations.tryHold("evening", "A-1", "u2"),
  reservations.tryHold("matinee", "A-1", "u2"),
]).then((results) => console.log(results));
