console.log("1. 시작");
setTimeout(() => console.log("2. setTimeout"), 0);
setImmediate(() => console.log("3. setImmediate"));
process.nextTick(() => console.log("4. nextTick"));
Promise.resolve().then(() => console.log("5. Promise"));
console.log("6. 종료");
