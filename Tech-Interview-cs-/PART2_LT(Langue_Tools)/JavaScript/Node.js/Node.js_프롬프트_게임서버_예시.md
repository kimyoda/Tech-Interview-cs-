# 🌐 Node.js 게임서버 프로토콜과 규칙

## 기본 프롬프트 예

Node.js, JavaScript로 서버 개발을 할 시

- 기존 코드가 있으면 모듈 방식(ESM 또는 CommonJS)을 그대로 따라야 한다
- 클라이언트가 쓰는 경로, 패킷 빌드, 오류 코드를 유지한다
- Handler에 입력을 검증, Service에 점수와 보상을 판정해야 한다
- 여러 번 요청해도 같은 보상은 한 번만 지급해야 한다. 실시간 처리 중에는 긴 계산을 피한다
- 운영 DB 변경, 배포, 외부 발송, 패키지 변경, 데이터 삭제는 사전에 승인을 받아야 한다
- 요청한 범위만 다루고, 변경 내용과 실제 확인한 결과를 짧게 확인

## 연동 대상

- **프로그램:** [게임 클라이언트 이름 / 엔진·버전], [운영툴 이나 어드민 같은 함께 연동하는 툴]
- **통신:** [HTTP API / WebSocket / TCP]
- **계약 기준:** [API·패킷 문서 또는 클라이언트 경로]
- 이미 배포된 구버전 클라이언트가 계속 동작해야 한다
- 연동 툴이 이미 쓰는 경로, 필드 이름, 타입, 응답 코드를 기준으로 한다
- 계약을 바꿔야 하면 연동 툴이나 프로그램에 고쳐야 되는 부분도 함께 알려줘야 한다

## 기술 스택

- **Runtime:** Node.js [버전], JavaScript ([ESM / CommonJS])
- **HTTP/실시간:** [Express / Fastify / 내장 http], [ws / Socket.IO / net]
- **Database:** [MySQL 버전], 접근 방식 [mysql2 / Knex / Sequelize 등]
- **Cache·Queue:** Redis ([용도])
- **Infrastructure:** [운영 환경], 로컬 [Docker Compose 등]

## 실행 규칙

- **Shell Commands:** `package.json`의 `scripts`와 잠금 파일을 확인, 기존 패키지 매니저와 모듈 방식을 유지.
- **언어:** JavaScript로 작성한다. TypeScript를 도입하거나 `.ts`로 바꿀때 팀에 의견을 묻는다.
- **승인 필요:** 운영 DB 변경, 배포, 외부 발송, 패키지 추가·버전 변경, 데이터·볼륨·큐 삭제(`FLUSHALL`, `down -v` 등)는 먼저 확인한다
- **작업 방식:** 연동 계약과 비슷한 기존 코드를 먼저 확인하고 요청한 범위만 고친다. 실행하지 못한 것은 체크한다.

## 코딩 가이드라인

### 요청 흐름

`Route -> Handler -> Service -> Repository / Redis -> Response`

### Protocol-Handler

- 예: `/api/cherring_ranking/get_data` -> `src/protocols/cheering-ranking/get-data.handler.js`
- 핸들러는 등록 목록에서 찾는다. URL 문자열로 파일 경로를 만들어 `import()`·`require()`하지 않는다.
- 핸들러는 `handle(common, request)` 형태로 통일, 입력 확인·Service 호출·응답 생성만 담당.
- 응답 키 변환(카멜케이스 -> 스네이크케이스)은 공통 함수 한 곳에서 한다.

### 규칙

- 점수, 보상, 구매 가능 여부는 서버가 판정한다. 클라이언트 값을 그대로 저장하지 않는다
- 실시간 통신은 방 상태를 한 곳에서만 바꾸고, 이미 처리한 `sequence`는 무시한다
- 유저 액션(플레이, 보상, 구매, 랭킹 등록)은 로그로 남긴다.

### JavaScript / Node.js

- 외부 입력은 타입, 필수값, 범위를 검사한 뒤 사용 ([검증 라이브러리])
- 여러 곳에서 쓰는 객체 형태는 JSDoc로 적는다
- DB, Redis, 시계는 팩토리 함수 인자로 주입한다 (`createServcie({db, redis, clock })`)
- Promise는 `await` 하거나 오류를 처리한다. 요청 처리 중 동기 I/O, 긴 계산, 무제한 `Promise.all`을 피한다.

## 데이터베이스 규칙

- **연결:** `user`(유저), `ranking`(랭킹) 등 실제 연결명에 맞게 수정한다.
- 트랜잭션 안의 모든 쿼리는 같은 커넥션으로 실행, 끝나면 반납
- SQL은 파라미터 바인딩을 사용
- **스키마:** [마이그레이션 담당 프로젝트]에서 관리. 담당이 아니면 바꾸지 말고 필요한 변경을 알려준다.
- **마스터 데이터:** DB를 직접 조회하지 않고 Redis 캐시를 거친다
- **보상 지급:** 고유 제약과 트랜잭션으로 한 번만 지급. Redis는 함께 롤백되지 않음

## 테스트 규칙

- 성공, 실패, 중복 요청을 확인
- 범위를 벗어난 값과 다른 유저 지정을 확인
- 테스트 DB, Redis 키는 운영·개발 데이터와 분리

## 명령어 참조

- **설치:** `npm ci` (npm 기준)
- **로컬 실행:** [명령]
- **문법 검사:** `node --check {파일}`
- **전체 테스트:** `npm test`
- **특정 테스트:** `node --test {파일}` (내장 일 때)

## 문서화

- **목적:** 연동 프로그램 공유
- **경로:** [문서 경로] (Markdown)
- **API:** `00_api_template.md`를 참조 `[컨텐츠명]_[핸들러명].md`로 작성 `00_api_list.md`dp cnrk
- **공통 객체:** `00_common_object.md`
- **응답(오류) 코드:** 코드의 오류 정의 기준으로 `00_result_code_list.md`에 정리
