// strategy.cjs - 할인 규칙을 함수로 분리
const discounts = new Map([
  ["basic", (price) => price],
  ["silver", (price) => Math.floor((price * 95) / 100)],
  ["gold", (price) => Math.floor((price * 90) / 100)],
]);

const checkout = (price, discount) => ({ price, total: discount(price) });

for (const grade of ["basic", "silver", "gold"]) {
  console.log(grade, checkout(15000, discounts.get(grade)).total);
}
