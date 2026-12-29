// 결제 수단에 맞는 객체를 만듬
const creators = new Map([
  ["card", () => ({ pay: (amount) => `카드 ${amount}원 승인` })],
  ["point", () => ({ pay: (amount) => `포인트 ${amount}P 차감` })],
]);

function createPayment(method) {
  const create = creators.get(method);
  if (!create) {
    throw new Error(`지원하지 않는 결제 수단: ${method}`);
  }
  return create();
}

console.log(createPayment("card").pay(15000));
console.log(createPayment("point").pay(15000));
try {
  createPayment("toString");
} catch (err) {
  console.log(err.message);
}
