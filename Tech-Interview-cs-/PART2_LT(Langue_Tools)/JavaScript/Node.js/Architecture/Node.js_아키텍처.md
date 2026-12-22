# 🌐 Node.js 아키텍처

## 1. Node.js

Node.js는 V8에서 JavaScript를 실행하고 네트워크, 파일, 타이머를 다루는 런타임. 한 이벤트 루프에서 JavaScript 콜백은 하나씩 실행. 네트워크 준비를 기다리는 일은 운영체제에 맡길 수 있고 비동기 파일 작업 등은 libuv의 스레드 풀을 사용. 이 차이가 한 프로세스에 많은 연결을 유지할 수 있는 이유. [Node.js 실행 모델](https://nodejs.org/learn/asynchronous-work/dont-block-the-event-loop)

```mermaid
flowchart LR
    C["플레이어 A와 B"] --> E["이벤트 루프에서 JS 콜백 실행"]
    E -->|"네트워크 I/O 요청"| OS["운영체제"]
    OS -->|"준비 또는 완료 통지"| E
    E -->|"비동기 파일 읽기 등"| UV["libuv 스레드 풀"]
    UV -->|"완료 통지"| E
    E -->|"명시적으로 위임한 계산"| W["Worker 스레드"]
    W -->|"계산 결과"| E
```

| 구성 요소           | 일                                                                                 | 지연 현상                                   |
| ------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------- |
| V8과 현재 JS 스레드 | 콜백 안의 파싱·계산·상태 변경                                                      | 같은 루프에 있는 다른 방까지 입력 처리 지연 |
| libuv 이벤트 루프   | I/O와 타이머 등 다음에 실행할 작업 조율                                            | 준비된 콜백이 실행 기회를 기다림            |
| libuv 스레드 풀     | 파일 I/O를 포함한 일부 내장 비동기 작업(`fs`, `dns.lookup`, 일부 `crypto`, `zlib`) | 같은 풀을 쓰는 작업의 대기 증가             |
| Worker 스레드       | 직접 분리한 CPU 중심 JavaScript                                                    | 전달 비용과 대기열이 커지면 처리량 정체     |

- **동시성 ≠ 병렬성**: 연결 1만 개를 유지해도 메인 스레드의 JS는 한 번에 하나만 실행된다.
- **`async`는 스레드를 바꾸지 않는다**: `async` 함수 안의 긴 반복문도 호출한 스레드를 그대로 점유
- 스레드 풀 크기는 `UV_THREADPOOL_SIZE`로 조절. 늘리기 전에 실제로 풀에서 대기하는지 측정

---

## 2. 서버 전체 구조

런타임 위에 서버를 어떻게 나눌지가 아키텍처다. 실시간 방 기반 게임 서버의 한 예

```mermaid
flowchart TB
    Client["클라이언트"]
    subgraph Process["Node.js 게임 서버 프로세스"]
        GW["연결 계층<br/>인증 · 파싱 · 요청 제한"]
        RM["방 관리자<br/>roomId -> Room"]
        ROOM["Room<br/>상태의 유일한 변경 주체"]
        UC["유스케이스<br/>보상 지급 · 전적 저장"]
        WK["Worker<br/>무거운 계산"]
    end
    DB[("MySQL<br/>원장 · 영구 데이터")]
    REDIS[("Redis<br/>방 위치 · 랭킹")]
    BG["후속 처리 워커"]

    Client <-->|"WebSocket / TCP"| GW
    GW --> RM --> ROOM
    ROOM --> UC --> DB
    ROOM <--> WK
    RM --> REDIS
    DB -->|"outbox"| BG --> REDIS
```

| 계층           | 책임                                | 하지 않는 것               |
| -------------- | ----------------------------------- | -------------------------- |
| 연결 계층      | 인증, 메시지 검증, 크기 · 빈도 제한 | 게임 규칙 판정             |
| 방 관리자      | 방 생성 · 조회 · 종료               | 방 내부 상태 직접 수정     |
| Room           | 입력 적용, 판정, 상태 전파          | 틱 안에서 DB 응답 기다리기 |
| 유스케이스     | 트랜잭션, 중복 지급 방지            | 소켓 객체 다루기           |
| 후속 처리 워커 | 랭킹, 알림, 통계                    | 지급 원본 데이터 결정      |

### 입력 하나가 처리되는 흐름

```mermaid
sequenceDiagram
    participant C as 클라이언트
    participant G as 연결 계층
    participant R as Room
    participant D as DB
    C->>G: move {seq: 17, dx: 1}
    G->>G: 인증 계정, 형식 확인
    G->>R: 입력 큐에 추가
    R->>R: 다음 틱에 seq·이동 범위 판정
    R-->>C: 상태 스냅샷 (lastSeq: 17)
    R->>D: (경기 종료 시) 결과 저장
    D-->>R: 커밋 완료
```

핵심은 세 가지.

1. **상태 소유자는 하나**: 방 상태는 해당 `Room`만 바꾼다
2. **빠른 경로와 느린 경로 분리**: 틱은 메모리에서 끝내고, DB 저장은 틱 밖에서 한다
3. **서버가 판정**: 클라이언트는 결과가 아니라 입력을 보낸다

---

## 3. 이벤트 루프의 핵심

### 3.1 비동기 파일 읽기

```js
// io.cjs - 자기 자신을 읽으므로 별도 텍스트 파일이 없음
const { readFile } = require("node:fs");

readFile(__filename, "utf-8", (err, source) => {
  if (err) {
    console.error(err.message);
    process.exitCode = 1;
    return;
  }
  console.log("읽기 완료", source.length > 0);
  setTimeout(() => console.log("timer in I/O"), 0);
  setImmediate(() => console.log("immediate in I/O"));
});
console.log("다음 작업");
```

**출력**

```text
다음 작업
읽기 완료 true
immediate in I/O
timer in I/O
```

**관찰값** · `다음 작업` -> `읽기 완료 true` -> `immediate in I/O` -> `timer in I/O`

파일 읽기를 등록한 뒤 현재 코드는 계속 진행. I/O 콜백 안에서 `setImmediate`가 `setTimeout(..., 0)`보다 먼저 실행

### 3.2 단계와 큐

| 단계              | 역할                                 |
| ----------------- | ------------------------------------ |
| timers            | 실행할 시간이 된 타이머 콜백         |
| pending callbacks | 다음 반복으로 미뤄진 일부 I/O 콜백   |
| idle, prepare     | libuv 내부 준비                      |
| poll              | 새 I/O 이벤트를 기다리거나 콜백 처리 |
| check             | `setImmediate` 콜백                  |
| close callbacks   | 소켓 등의 일부 종료 콜백             |

- Node.js 20(libuv 1.45)부터 반복 중 타이머는 poll 뒤에 처리. 다만 루프에 처음 진입하기 전에 타이머를 한 번 실행하는 동작은 남아 있음
- `process.nextTick`과 Promise 반응은 위 단계와 **별도의 큐**에서 실행
- 공식 문서는 `process.nextTick`을 과거로 분류, `queueMicrotask`를 권장

### 3.3 실행 순서는 어디까지 예측할 수 있는지

같은 코드를 `order.cjs`와 `order.mjs`로 저장해 비교

```js
// order.cjs
console.log("1. 시작");
setTimeout(() => console.log("2. setTimeout"), 0);
setImmediate(() => console.log("3. setImmediate"));
process.nextTick(() => console.log("4. nextTick"));
Promise.resolve().then(() => console.log("5. Promise"));
console.log("6. 종료");
```

| 실행               | 앞부분           | 2와 3의 순서     |
| ------------------ | ---------------- | ---------------- |
| CommonJS 최상위    | 1 -> 6 -> 4 -> 5 | 보장 없음        |
| ES 모듈 최상위     | 1 -> 6 -> 5 -> 4 | 보장 없음        |
| I/O 콜백 내부(3.1) | -                | immediate가 먼저 |

ES 모듈의 최상위 코드는 이미 마이크로태스크 처리 문맥에서 평가된다. 타이머 숫자는 "이 시간이 지나면 실행 가능"이라는 뜻이며 정시 실행을 약속하지 않음

### 3.4 한 방의 계산이 다른 방을 멈춘다

```js
// block.cjs
const start = performance.now();
const at = () => `${Math.round(performance.now() - start)}ms`;

// 방 B: 50ms 뒤에 입력을 처리하고 싶음
setTimeout(() => console.log("방 B 입력 처리", at()), 50);

// 방 A: 300ms 걸리는 전투 계산 (async를 붙여도 결과는 같다)
async function battleInRoomA() {
  const end = performance.now() + 300;
  while (performance.now() < end) {}
  console.log("방 A 계산 끝", at());
}
battleInRoomA();
```

**출력**

```text
방 A 계산 끝 300ms
방 B 입력 처리 327ms
```

타이머 시간이 지나도 메인 스레드가 비어야 콜백을 실행할 수 있음

---

## 4. 서버 아키텍처 패턴

### 4.1 계층형 구조: 요청과 응답 분리

```text
GET /me/characters
  -> Router     경로와 메서드 결정
  -> Handler    인증한 계정과 입력 범위 확인
  -> UseCase    이 사용자가 볼 수 있는 캐릭터 선택
  -> Repository 계정 범위로 DB 조회
  -> Mapper     공개 필드만 JSON으로 변환
```

```js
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
```

계정 ID는 요청 본문이 아닌 **인증 결과**에서 가져온다. 그래야 다른 사람의 캐릭터를 조회할 수 없다.

### 4.2 상태 소유권과 동시성

**한 스레드에서도 경쟁은 생긴다** `await` 사이에 다른 요청의 코드가 실행되기 때문

```js
// race.cjs
const { setTimeout: sleep } = require("node:timers/promises");

let gold = 100;
const read = async () => {
  await sleep(10);
  return gold;
};

const write = async (value) => {
  await sleep(10);
  gold = value;
};

async function addGold(amount) {
  const current = await read();
  await write(current + amount);
}

// 같은 key의 작업을 한 줄로 세우는 직렬화 큐
const tails = new Map();
function serialize(key, task) {
  const run = (tails.get(key) ?? Promise.resolve()).then(task);
  const tail = run
    .catch(() => {})
    .finally(() => {
      if (tails.get(key) === tail) {
        tails.delete(key);
      }
    });
  tails.set(key, tail);
  return run;
}

(async () => {
  await Promise.all([addGold(50), addGold(50)]);
  console.log("직렬화 없음:", gold); // 150 (50이 사라짐)

  gold = 100;
  await Promise.all([
    serialize("acc-1", () => addGold(50)),
    serialize("acc-1", () => addGold(50)),
  ]);
  console.log("직렬화 있음:", gold); // 200
})();
```

직렬화 큐는 **프로세스 하나 안에서만** 유효. 영구 지급은 DB의 고유 제약과 조건부 변경으로 보호.
