// db.cjs - 처음 불러올 때 한 번만 실행
console.log("DB 풀 생성");
module.exports = { query: () => "ok" };
