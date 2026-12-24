// adapter.cjs - 외부 SDK를 감싼다
// 외부에서 받은 SDK라고 가정
const externalSdk = {
  requestPay({ ref_no, amt }, callback) {
    setImmediate(() =>
      callback(null, { rc: amt > 0 ? "0000" : "9001", tid: `T-${ref_no}` }),
    );
  },
};

// 우리 서비스가 원하는 모양: charge({ orderId, amount }) → { ok, transactionId }
const createPaymentAdapter = (sdk) => ({
  charge: ({ orderId, amount }) =>
    new Promise((resolve, reject) => {
      sdk.requestPay({ ref_no: orderId, amt: amount }, (err, res) => {
        if (err) {
          return reject(err);
        }
        resolve({
          ok: res.rc === "0000",
          transactionId: res.rc === "0000" ? res.tid : null,
        });
      });
    }),
});

(async () => {
  const payment = createPaymentAdapter(externalSdk);
  console.log(await payment.charge({ orderId: "o-1", amount: 15000 }));
  console.log(await payment.charge({ orderId: "o-2", amount: 0 }));
})();
