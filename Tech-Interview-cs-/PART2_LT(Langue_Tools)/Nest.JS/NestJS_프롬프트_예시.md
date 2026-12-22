# 🌐 NestJS*게임서버*프롬프트\_예시

## 연동대상

- **프로그램:** [게임 클라이언트 이름 / 엔진·버전], [운영툴 등 연동하는 툴]
- **통신:** [HTTP API / WebSocket / TCP]
- **계약 기준:** [API·패킷 문서 또는 클라이언트 저장소]
- 이미 배포된 구버전 클라이언트가 동작해야함
- 연동 툴이 쓰는 경로, 필드, 타입, 응답 코드를 기준

## 기술 스택

- **Framework:** NestJS[버전] ([Express / Fastify], [WebSocket 어댑터])
- **Runtime:** Node.js [버전], TypeScript
- **Database:** [MySQL 버전], ORM [TypeORM / Prisma 등]
- **Cache·Queue:** Redis ([용도])
- **Infrastructure:** [운영 환경], 로컬 [Docker Compose 등]

## 규칙

- **Shell Commands:** `package.json`의 `scripts`와 잠금 파일을 확인 기존 설정(ESM/CJS, ORM)을 유지한다. ESM이면 상대 경로 import에 `.js`를 붙임
- **승인 필요:** 운영 DB 변경, 배포, 외부 발송, 패키지 추가·버전 변경, 데이터·볼륨·큐 삭제(`FLUSHALL`, `down -v` 등)는 먼저 확인
- **작업 방식:** 연동 계약과 비슷한 기존 코드를 먼저 확인 후 요청한 범위만 고친다.

## 코딩 가이드 라인

### 요청 흐름

`Guard -> Controller / Gateway -> Service -> Repository / Redis -> Response DTO`

### Protocol 매핑

- `/api/cheering_ranking/get_data` -> `CheeringRankingController`의 `get_data`
- 기존 경로, 키 표기, POST 상태 코드(`@HttpCode`)를 유지한다. 키 변환은 Interceptor 등 한 곳에서 한다.
- Gateway에 `ValidationPipe`와 Guard를 직접 지정, HTTP와 같은 Service를 호출한다

### 규칙

- 점수, 보상, 구매 가능 여부는 서버가 판정. 클라이언트 값을 그대로 저장하지 않음
- 실시간 방 상태는 한 곳에서만 바꾸고, 이미 처리한 `sequence`는 무시한다
- 유저 액션(플레이, 보상, 구매, 랭킹 등록)은 로그로 남긴다.

### NestJS 공통

- 도메인별 모듈로 나누고 필요한 Provider만 export한다
- 싱글턴 Provider에 요청·유저별 상태를 두지 않는다
- DTO와 `ValidationPipe`로 입력을 검증, Entity를 그대로 반환하지 않음

## 데이터베이스 규칙

- **연결:** `user`(유저), `ranking`(랭킹) 등 실제 연결명에 맞게 수정한다.
- 트랜잭션 안에서 콜백이 받은 연결명만 사용 (TypeORM 기준)
- 운영 `synchronize`는 끈다
- **스키마:** [마이그레이션 담당 프로젝트]에서 관리한다.
- **마스터 데이터:** DB를 직접 조회하지 않고 Redis 캐시를 거친다.
- **보상 지급:** 고유 제약과 트랜잭션으로 한 번만 지급. Redis 롤백은 막는다

## 테스트 규칙

- 성공, 실패, 중복 요청을 확인
- 범위를 벗어난 값과 다른 유저 지정을 확인
- 테스터 DB와 Redis 키는 운영·개발 데이터와 분리한다

## 명령어 참조

- **설치:** `npm ci` (npm 기준)
- **개발 실행:** `npm run start:dev`
- **빌드:** `npm run build`
- **전체 테스트:** `npm test` (Jest인지 Vitest인지 `scripts` 확인)
- **특정 테스트:** `npm test -- {파일}`
- **e2e:** `npm run test:e2e`

## 문서화

- **목적:** 개발자와 공유
- **목적:** [문서 경로] (Markdown)
- **API:** `00_api_template.md`를 참조 `[컨텐츠명]_[핸들러명].md`로 작성 후 `00_api_list.md`에 추가
- **공통 객체:** `00_common_object.md`
- **응답(오류) 코드:** 코드의 오류 정의 기준으로 `00_result_code_list.md`에 정리
