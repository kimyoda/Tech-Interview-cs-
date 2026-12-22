// layered.cjs
const { error } = require("node:console");
const http = require("node:http");

// Repository: 저장소 접근만 담당 (예제에서 메모리)
const characterRepository = {
  rows: [
    {
      id: 1,
      accountId: "acc-1",
      name: "기사",
      level: 12,
      internalMemo: "GM 확인",
    },
    { id: 2, accountId: "acc-2", name: "궁수", level: 7, internalMemo: "" },
  ],
  async findByAccount(accountId) {
    return this.rows.filter((row) => row.accountId === accountId);
  },
};

// UseCase: HTTP모른다. 배치나 소켓에서 재사용 할 수 있음
const listCharacters = (repository) => (accountId) =>
  repository.findByAccount(accountId);

// Mapper: 공개 필드만 내보낸다
const toResponse = ({ id, name, level }) => ({ id, name, level });

// Handler: 인증과 HTTP 변환
const sessions = new Map([["token-1", "acc-1"]]); // 예제용 세션
const createHandler = (useCase) => async (req, res) => {
  const send = (status, body) => {
    res.writeHead(status, {
      "content-type": "application/json; charset=utf-8",
    });
    res.end(JSON.stringify(body));
  };
  try {
    if (req.method !== "GET" || req.url !== "/me/characters") {
      return send(404, { error: "NOT_FOUND" });
    }
    const accountId = sessions.get(req.headers.authorization);
    if (!accountId) {
      return send(401, { error: "UNAUTHORIZED " });
    }
    const characters = await useCase(accountId);
    send(200, characters.map(toResponse));
  } catch (err) {
    console.error(err);
    send(500, { error: "INTERNAL" }); // 내부 오류 내용은 노출하지 않음
  }
};

// 조립
const server = http.createServer(
  createHandler(listCharacters(characterRepository)),
);

server.listen(0, "127.0.0.1", async () => {
  const url = `http://127.0.0.1:${server.address().port}/me/characters`;
  const ok = await fetch(url, { headers: { authorization: "token-1" } });
  console.log(ok.status, await ok.text());
  const denied = await fetch(url);
  console.log(denied.status, await denied.text());
  server.close();
});
