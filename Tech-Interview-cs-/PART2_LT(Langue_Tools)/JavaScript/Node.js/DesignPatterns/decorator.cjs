// decorator.cjs - 함수를 감싸 기능을 더한다
const findEvent = async (id) => {
  console.log("DB 조회", id);
  return {
    id,
    title: "겨울 콘서트",
  };
};

const withCache = (fn) => {
  const cache = new Map();
  return async (id) => {
    if (!cache.has(id)) {
      cache.set(id, await fn(id));
    }
    return cache.get(id);
  };
};

const withLog = (fn) => async (id) => {
  console.log("요청", id);
  const result = await fn(id);
  console.log("응답", result.title);
  return result;
};

const find = withLog(withCache(findEvent));

(async () => {
  await find(1);
  await find(1); // DB 조회 없음
})();
