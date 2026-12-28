# 🧱 Node.js 디자인 패턴 · JavaScript

**디자인 패턴(Desgin Pattern)**은 소프트웨어를 설계할 때 반복해서 마주치는 문제를 해결하기 위해 **누가 어떤 일을 맡고 서로 어떻게 협력할지** 정리한 방법

## 1부. 디자인 패턴

### 1.1 역할을 나누는 이유

기능 하나를 만들 때는 한 함수가 필요한 객체를 만들고, 사용하고, 결과를 처리리해도 읽기 쉽다. 여러 함수가 똑같은 준비 과정을 직접 수행하면 준비 방법이 바뀔 때마다 여러 곳을 고쳐야 한다.

이때 **준비하는 역할**과 **사용하는 역할**을 나누는 방법을 생각할 수 있음. 사용하는 쪽은 어떤 요청을 보내고 어떤 결과를 받을지만 알면 괜찮다. 준비 과정이 바뀌어도 약속이 유지되면 사용하는 코드는 그대로 둔다.

```text
역할을 나누기 전                                역할을 나눈 뒤
호출자 A ─ 직접 준비하고 사용          호출자 A ─┐
호출자 B ─ 직접 준비하고 사용          호출자 B ─┼─ 준비 담당에게 요청 → 결과를 받아 사용
호출자 C ─ 직접 준비하고 사용          호출자 C ─┘
```

여러 상황에 다시 적용할 수 있는 역할 분담에 이름을 붙이면, 팀에서 설계 의도와 장단점을 짧게 이야기할 수 있음. 역할을 나눌수록 작업을 이해하려고 따라가야 할 코드가 늘어난다. 바뀔 이유가 없거나 한 곳에서 끝나는 처리면 단순한 함수로 두어도 좋다

### 1.2 패턴 설명에서 자주 쓰이는 용어

| 용어                 | 뜻                                              | 질문                                       |
| -------------------- | ----------------------------------------------- | ------------------------------------------ |
| 호출자               | 다른 코드에 일을 요청하는 쪽                    | 누가 이 동작을 시작하는지?                 |
| 책임                 | 한 역할이 맡은 일                               | 이 부분은 무엇을 결정하는지?               |
| 계약 또는 인터페이스 | 호출 방식, 입력, 결과, 실패에 관한 약속         | 내부를 바꿔도 무엇을 지켜야 하는지         |
| 구현                 | 약속한 일을 실제로 수행하는 코드                | 같은 일을 다른 방식으로 처리할 수 있는 지  |
| 위임                 | 작업의 일부를 다른 역할에 맡기는 것             | 어디로 일을 넘기는 지                      |
| 의존성               | 내 코드가 동작하기 위해 필요한 다른 함수나 객체 | 필요한 대상을 직접 만드는지, 밖에서 받는지 |

### 1.3 아키텍처와 디자인 패턴의 관계

**아키텍처**는 시스템의 주요 구성 요소와 경계, 의존 방향, 통신과 데이터 소유에 관한 결정. **디자인 패턴**은 그 구조 안에서 반복되는 설계 문제를 다룬다.

| 관점              | 관심사               | 질문                                                         |
| ----------------- | -------------------- | ------------------------------------------------------------ |
| 아키텍처          | 시스템의 경계와 제약 | 어떤 모듈이 데이터를 소유, 어느 방향으로만 의존할 수 있는 지 |
| 디자인 패턴       | 역할 사이 협력       | 저장 방식을 교체할 때 호출자를 어떻게 보호하는 지            |
| 언어와 프레임워크 | 설계를 표현하는 수단 | 함수, 클래스, 모듈 중 무엇으로 역할을 나타내는 지            |

계층을 나누고 계층 간 의존 방향을 정하면 아키텍처를 설명. 경계에서 저장 작업을 담당하는 객체의 계약을 정하면 Repository 패턴을 설명. 패턴 하나가 아키텍처 결정을 실현하는데 쓰임.

### 1.4 생성·구조·행위는 무엇을 기준으로 나누는 지

디자인 패턴을 정리한 고전인 **Design Patterns**의 네 저자를 GoF(Gang of Four)라고 부른다. 23개 패턴을 **주된 목적**에 따라 세 가지로 분류한다

| 분류                | 질문                                         | 바뀌는 부분              | 내용                               |
| ------------------- | -------------------------------------------- | ------------------------ | ---------------------------------- |
| 생성형 · Creational | 누가 만들고 몇 개를 공유하는 지              | 생성 절차와 인스턴스 수  | 팩토리 계열, Singleton             |
| 구조형 · Structural | 서로 다른 구성 요소를 어떻게 연결하는 지     | 연결 방식과 기능 조합    | Adapter, Decorator                 |
| 행위형 · Behavioral | 누가 어떤 방식으로 일하고 소식을 전달하는 지 | 실행 규칙과 역할 간 협력 | Strategy, Observer, State, Command |

**Repository**는 데이터 접근을 다루는 별도의 엔터프라이즈 앱 패턴이다. **의존성 주입(DI)**은 필요한 대상을 외부에 전달하는 설계 기법. 하나의 구현에서 DI로 여러 패턴을 연결할 수 있음

<details>
<summary>참고 · GoF 23개 패턴 전체에 위치 확인</summary>

| 분류      | 이름                                                                                                                             |
| --------- | -------------------------------------------------------------------------------------------------------------------------------- |
| 생성 5개  | Abstract Factory, Builder, Factory Method, Prototype, Singleton                                                                  |
| 구조 7개  | Adapter, Bridge, Composite, Decorator, Facade, Flyweight, Proxy                                                                  |
| 행위 11개 | Chain of Responsibility, Command, Interpreter, Iterator, Mediaator, Memento, Observer, State, Strategy, Template Method, Visitor |

실무에서 넓게 쓰는 `팩토리`에 여러 형태가 있음. 목록에 **Factory Method**와 **Abstract Factory**가 각자 독립된 이름으로 들어간다

</details>

---

<a id="principles"></a>

## 2부. 패턴별로 누가 어떤 일을 맡는 지

우선 각 문단의 첫 문장과 **역할의 흐름**을 읽는다. 화살표는 왼쪽 역할이 오른쪽 역할에 일을 맡긴다는 뜻.

### 생성형 · 객체를 준비하는 책임

<a id="p1"></a>

#### 01. 팩토리(Factory) 계열 - 객체를 만드는 책임을 분리

여러 호출자가 구체적인 종류와 초기화 절차를 모두 알면 생성 방법이 바뀔 때 함께 수정해야 한다. 팩토리는 이 지식을 한곳에 모으고 호출자에게 사용할 준비가 된 대상을 돌려준다

**호출자 -> 생성 담당 -> 공통 계약을 지키는 객체 반환**

- **단순 팩토리(Simple Factory)**는 한 함수나 객체가 입력을 보고 어떤 대상을 만들지 결정.
- **팩토리 메서드(Factory Method)**에서 상위 클래스가 공통 처리 흐름을 정하고 하위 클래스가 생성 메서드를 재정의해 구체적인 종류를 정한다.
- **추상 팩토리(Abstract Factory)**는 서로 맞는 여러 종류의 객체를 한 제품군으로 생성할 수 있는 계약을 제공

이미 만들어진 대상 중 하나를 찾아 반환한다면 그 동작은 **선택**이다. 생성과 선택을 구분하려면 새 객체가 실제로 생기는 위치를 찾음

[예제 01로 이동](#e1)

<a id="p2"></a>

#### 02. 싱글턴(Singleton) - 인스턴스 수와 접근을 관리

인스턴스는 실행 중에 실제로 만들어진 객체. 고전적인 싱글턴은 특정 클래스의 인스턴스를 하나로 제한, 그 객체에 접근할 경로를 제공.

**사용자 A와 B -> 같은 접근 경로 -> 하나의 인스턴스**

두 곳에서 같은 객체를 받더라도 누가 그 개수를 보장하는지 따져야 한다. 모듈 캐시나 프레임워크가 한 범위 안에서 객체를 재사용할 수도 있음. 공유 객체의 값을 바꾸면 다른 사용자에게도 영향을 줄 수 있음

[예제 02로 이동](#e2)

### 구조형 · 객체를 연결하는 책임

<a id="p3"></a>

#### 03. 어댑터(Adapter) - 서로 다른 호출 규약을 맞춘다

필요한 동작은 이미 있지만 호출자가 기대하는 입력이나 결과의 형태가 다를 수 있음. 어댑터는 호출자가 원하는 계약을 제공, 안에서 기존 대상의 방식으로 요청과 결과를 번역

**호출자 -> 어댑터가 입력 변환 -> 기존 대상 -> 어댑터가 결과 변환 -> 호출자**

변환이 한곳에 모이는 대신 양쪽의 의미 차이를 정확하게 처리해야 한다. 두 대상의 실패 방식이 다르면 어떤 상황을 실패로 전달하지도 계약에 포함

[예제 03로 이동](#e3)

<a id="p4"></a>

#### 04. 데코레이터(Decorator) - 호출 방법을 유지하면서 기능을 더한다

기본 동작에 부가 기능을 조합하고 싶을 때 사용. 원본을 감싼 객체가 원본과 같은 계약을 제공하므로 호출자는 두 대상을 같은 방식으로 사용할 수 있음

**호출자 -> 바깥 기능 -> 안쪽 기능 -> 원본 동작 -> 역순으로 복귀**

여러 겹을 조합할 수 있으나 감싸는 순서에 따라 실행되는 범위가 달라짐. 안쪽 호출을 생략할 수 있으면 바깥에 둔 기능만 실행될 수도 있음.

[예제 04로 이동](#e4)

### 행위형 · 동작과 협력의 책임

<a id="p5"></a>

#### 05. 전략(Strategy) - 한 작업을 수행하는 방법을 교체

처리 순서는 같은데 한 단계의 계산법만 달라질 때, 각 계산법에 같은 입력과 결과를 약속, 나머지 흐름을 담당하는 코드가 선택된 계산법에 그 단계만 맡긴다

**선택하는 쪽 -> 사용할 전략 지정 -> 공통 처리 흐름이 전략 실행**

선택 기준과 알고리즘을 따로 고칠 수 있음. 분기 자체는 선택하는 쪽에 남을 수 있음. 계산법이 하나고 바뀔 가능성이 작다면 분리비용이 더 클 수 있음

[예제 05로 이동](#e5)

<a id="p6"></a>

#### 06. 옵서버(Observer) - 변화를 여러 구독자에게 알린다

한 대상의 변화에 여러 코드가 독립적으로 반응해야 할 때 쓴다. 관찰자는 미리 관심을 등록한다. 대상은 변화가 생기면 등록된 관찰자에게 전달 방식에 따라 달라진다

[예제 06로 이동](#e6)

### 데이터 접근 · 저장 방법을 다루는 책임

<a id="p7"></a>

#### 07. 리포지토리(Repository) - 업무에 필요한 조회와 저장을 표현

업무 코드가 저장소의 질의 문법과 데이터 형태까지 알면 저장 방식이 달라질 때 업무 코드도 영향을 받음. 리포지토리는 업무에서 다루는 객체를 모아 둔 컬렉션처럼 접근할 수 있도록 조회와 저장 작업을 정의

**업무 코드 -> 조회 · 저장 계약 -> 저장소별 구현 -> 실제 데이터**

구현을 바꿔도 중복이나 실패를 판단하는 의미가 같아야 한다. 단순한 조회와 저장만 필요하고 기존 도구가 계약을 충분히 제공하면 계층을 더 둘 이유가 적다

[예제 07로 이동](#e7)

### 함께 쓰기 좋은 두 가지 행위형 패턴

<a id="p8"></a>

#### 08. 상태(State) - 현재 상태에 따라 동작과 다음 상태를 정함

같은 입력을 받더라도 현재 상태에 따라 허용되는 동작이 달라질 수 있음. 상태를 보관하는 객체가 현재 상태 객체에 판단을 맡기고, 판단 결과에 따라 다음 상태를 보관

**동작 요청 -> 현재 상태가 처리 -> 상태 유지 또는 다른 상태로 전환**

상태별 규칙을 모아 읽기 쉽지만 전체 전호나 경로는 여러 객체에 흩어질 수 있음. 허용되는 전환이 적다면 표나 단순 조건문으로도 충분

[예제 08로 이동](#e8)

<a id="p9"></a>

#### 09. 커맨드(Command) - 실행 요청을 하나의 단위로 만듬

무엇을 해야 하는지 정하는 시점과 실제 실행 시점을 분리하려면 요청에 필요한 정보를 한데 묶어 전달할 수 있음. 고전적인 형태에서 명령 객체가 실행 동작을 제공. 요청 데이터를 담는 객체와 처리 담당자를 분리하는 변형도 있음

**요청 생성자 -> 명령 -> 실행 담당자 -> 작업 대상**

명령을 보관하거나 순서대로 실행하기 쉬워진다. 나중에 실행하면 그 사이 작업 대상이 바뀌었을 수 있어 실행 조건을 다시 확인해야한다

[예제 09로 이동](#e9)

### Node.js 역할

JavaScript에서 함수를 변수에 담고, 다른 함수의 인수로 넘기고, 함수의 결과로 돌려줄 수 있음. 역할 하나를 함수 하나로 표현할 수 있음.

| 형태                                  | 의도                                                  |
| ------------------------------------- | ----------------------------------------------------- |
| 호출할 때 새 객체를 반환하는 함수     | 만드는 일을 한곳에 모았는 지                          |
| 매개변수로 받은 함수를 실행           | 교체 가능한 한 단계를 위임했는 지                     |
| 함수를 받아 새 함수를 반환            | 호출 규약을 번역하는지, 같은 규약으로 기능을 더하는지 |
| 모듈이 내보낸 객체를 여러 곳에서 사용 | 어디까지 같은 객체를 공유하는 지                      |

같은 함수 형태로도 여러 패턴을 구현할 수 있음. 패턴을 구분하려면 **함수를 받는 이유와 돌려주는 결과**를 같이 살펴야한다

---

<a id="examples"></a>

## 3부. 아홉 가지 예제

**가상 예매 서비스**에 앞에서 본 원리를 적용. 관객은 공연 정보를 읽고 좌석을 잠시 확보한 뒤 금액을 결제. 서비스의 각 문제를 따로 떼어 살펴보는 작은 코드들이다. 결제사나 데이터베이스에는 연결하지 않는다.

파일을 실행하려면 [4부의 명령](#review)을 사용한다.

[01 팩토리](#e1) · [02 싱글턴](#e2) · [03 어댑터](#e3) · [04 데코레이터](#e4) · [05 전략](#e5) · [06 옵서버](#e6) · [07 리포지토리](#e7) · [08 상태](#e8) · [09 커맨드](#e9)

<a id="e1"></a>

### 01. 팩토리 · 결제 수단에 맞는 객체 만들기

[↑ 원리 01](#p1)

카드와 포인트는 처리 방식이 다름. 모든 호출자가 각각 객체를 만드는 법을 알면 결제 수단이 늘 때 수정할 곳도 늘어난다

**확인 부분** `createPayment`가 어떤 객체를 돌려주든 호출자는 `pay`만 사용

```js
// factory.cjs - 결제 수단에 맞는 객체를 만든다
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
```

1. `creators`에 **객체를 만드는 함수** 두 개를 넣는다
2. `createPayment('card')`가 등록된 함수를 꺼내 `create()`를 실행. 시점에 새 객체가 생김
3. 호출자는 반환된 객체의 `pay(15000)`을 호출. `point`를 넘겨도 호출 방식은 같음

**출력**
`카드 15000원 승인`, `포인트 15000P 차감`이 나오고 `toString`은 등록한 키가 아니므로 오류 메시지가 출력

코드는 **단순 팩토리**다. `Map`으로 생성 함수를 찾은 후 그 함수를 실행해 객체를 만드는 부분이 중요하다

<a id="e2"></a>

### 02. 싱글턴 · 두 곳에서 같은 연결 풀을 쓰는지 확인

[↑ 원리 02](#p2)

```js
// db.cjs - 처음 불러올 때 한 번만 실행
console.log("DB 풀 생성");
module.exports = { query: () => "ok" };
```

```js
// singleton.cjs
const first = require("./db.cjs");
const second = require("./db.cjs");
console.log("같은 객체:", first === second);
```

1. 첫 번째 `require`에 `db.cjs`의 본문이 실행되고 객체 하나가 만들어짐
2. 두 번째 `require`는 같은 파일을 가리키므로 CommonJS 캐시의 객체를 돌려준다
3. `===`는 두 변수가 똑같은 객체를 참조하는지 검사

**실행 결과** `DB 풀 생성`, `같은 객체: true`

모듈 캐시가 제공하는 **공유 효과**다. 다른 경로의 모듈이나 별도 프로세스, Worker에서 객체가 나뉠 수 있음. 전체 서버에 하나만 만들어진다고 가정하면 안 된다

<a id="e3"></a>

### 03. 어댑터 · 외부 결제 모듈의 호출 방식 바꾸기

[↑ 원리 03](#p3)

외부 결제 모듈은 처리가 끝나면 콜백을 부른다. 우리 코드는 `await`로 결과를 받고, 성공 여부를 바로 읽고 싶음

**확인 부분** `charge` 양쪽에 필드 이름과 비동기 처리 방식이 어떻게 바뀌는지 확인

```js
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
```

1. 호출자가 `orderId`와 `amount`를 넘기면 어댑터가 이를 `ref_no`와 `amt`로 바꾼다
2. 외부 모듈이 콜백으로 돌려준 `rc`가 `'0000'` 이면 승인으로 해석, `tid`를 거래 번호로 매핑
3. 승인과 거절 모두 결과 객체로 반환. 콜백 자체에 오류가 전달되면 Promise를 거부

**출력:**

```text
{ ok: true, transactionId: 'T-o-1' }
{ ok: false, transactionId: null }
```

외부 모듈의 코드 체계가 바뀌면 이 변환을 수정. 시스템 오류와 정상적으로 처리된 거절을 구별할 수 있어야한다

<a id="e4"></a>

#### 04. 데코레이터 · 공연 조회에 캐시와 로그 더하기

[↑ 원리 04](#p4)

조회 결과를 저장해 두고 재사용하는 캐시와 매 요청을 남기는 로그가 필요. 기존 조회 함수는 그대로 사용

**확인** `withLog(withCache(findEvent))`를 안쪽부터 조립, 호출할 때는 바깥쪽부터 실행

```js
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
```

1. 첫 호출은 로그 -> 캐시 확인 -> 원본 조회 순서로 들어간다. 결과를 캐시에 넣고 응답 로그를 남김
2. 두 번째 호출도 바깥의 로그를 거친다. 캐시에 값이 있으므로 원본 함수까지 들어가지 않는다
3. 감싼 뒤에도 호출자는 `await find(1)`처럼 식별자 하나만 넘긴다

**출력**

```text
요청 1
DB 조회 1
응답 겨울 콘서트
요청 1
응답 겨울 콘서트
```

순서를 `withCache(withLog())`로 바꾸면 캐시에서 바로 반환하는 두 번째 호출은 로그도 남기지 않음. 순차 호출만 다루며 실제 캐시에 만료와 무효화 정책이 필요

<a id="e5"></a>

### 05. 전략 · 회원 등급별로 계산 방법 바꾸기

[↑ 원리 05](#p5)

결제 금액을 정리하는 흐름은 같으나 등급별 할인율은 다르다. 계산 단계만 다른 함수로 넘기는 것

**확인** `checkout`의 두 번째 인수는 계산을 맡은 함수. 등급 확인은 바깥에서 끝내야 한다

```js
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
```

1. 반복문이 `grade`로 `discounts`에서 계산 함수를 꺼냄
2. `checkout`은 현재 등급을 몰라도 `discount(price)` 한 줄로 최종 금액을 구함
3. `gold`일 때 15,000에 90을 곱하고 100으로 나눈 뒤 소수점 이하를 버린다

**출력**

```text
basic 15000
silver 14250
gold 13500
```

01번도 `Map`을 쓰지만 그곳의 함수는 객체를 만듬. 여기서 꺼낸 함수는 **계산을 수행**한다. 외부에서 등급을 받는다면 등록된 전략인지 먼저 검사.

<a id="6"></a>

### 06. 옵서버 · 예매 확정을 여러 곳에 알리기

[↑ 원리 06](#p6)

예매가 확정되면 통계와 화면 갱신이 각각 반응. 통계에서 오류가 나도 화면은 갱신하고 싶다.

**확인부분** 구독은 `events.on`, 통지는 `events.emit`이 맡음. `subscribe`는 각 처리기의 실패를 따로 받음

```js
// observer.cjs - 확정 사건을 여러 곳에서 구독한다
const { EventEmitter } = require("node:events");
const events = new EventEmitter();

// emit은 리스너를 등록 순서대로 동기 호출
// 한 리스너의 실패가 다음 리스너를 막지 않도록 감싼다
function subscribe(name, listener) {
  events.on(name, async (payload) => {
    try {
      await listener(payload);
    } catch (err) {
      console.log("리스너 실패:", err.message);
    }
  });
}

subscribe("reservation.confirmed", () => {
  throw new Error("통계 집계 오류");
});
subscribe("reservation.confirmed", ({ userId }) =>
  console.log("화면 갱신", userId),
);

events.emit("reservation.confirmed", { userId: "u1" });
console.log("emit 이후");
```

1. 두 리스너가 같은 사건 이름에 등록. 리스너는 통지를 받았을 때 실행되는 함수
2. `emit`이 등록한 함수를 순서대로 호출. 첫 리스너가 즉시 던진 예외는 감싼 함수의 `catch`에 처리
3. 두 번쨰 리스너는 `userId`를 읽어 화면 갱신 메시지를 출력

**실행 결과** 이 코드에서 `리스너 실패: 통계 집계 오류` -> `화면 갱신 u1` -> `emit 이후` 순서

`emit`은 리스너가 반환한 Promise의 완료를 기다리지 않는다. 여기서 두 리스너가 곧바로 출력. 실제 비동기 처리가 추가되면 완료 순서가 달라질 수 있고, 프로세스가 종료되면 미처리 작업은 사라질 수 있음

<a id="e7"></a>

### 07. 리포지토리 · 회차와 좌석을 묶어 저장

[↑ 원리 07](#p7)

한 회차의 한 좌석은 한 사람만 보류할 수 있음. 다른 회차라면 같은 좌석 번호를 사용할 수 있음

**먼저 볼 부분** 호출자는 `tryHold`로 보류를 요청. 어떤 키를 쓰고 어디에 저장할지는 `memoryReservations` 안에 있음

```js
// repository.cjs
function memoryReservations() {
  const rows = new Map();
  const keyOf = (show, seat) => JSON.stringify([show, seat]);
  return {
    find(show, seat) {
      return rows.get(keyOf(show, seat)) ?? null;
    },
    async tryHold(show, seat, member) {
      const key = keyOf(show, seat);
      if (rows.has(key)) {
        return "TAKEN";
      }
      rows.set(key, Object.freeze({ show, seat, member }));
      return "HELD";
    },
  };
}

const reservations = memoryReservations();
Promise.all([
  reservations.tryHold("evening", "A-1", "u1"),
  reservations.tryHold("evening", "A-1", "u2"),
  reservations.tryHold("matinee", "A-1", "u2"),
]).then((results) => console.log(results));
```

1. `keyOf`는 회차와 좌석 번호를 한 쌍으로 묶는다. 회원 ID는 좌석을 구별하는 키에 넣지 않음
2. 첫 번째 저녁 공연 요청이 자리를 차지. 두 번째 요청은 같은 키를 발견
3. 낮 공연은 별도 키를 쓰므로 같은 A-1 좌석도 다시 보류할 수 있음

**실행 결과** 요청을 나열한 순서대로 `[ 'HELD', 'TAKEN', 'HELD']`가 나온다

구현은 한 프로세스 안에서 확인과 저장 사이에 `await`가 없다. `Promise.all`로 호출해도 여러 서버의 경쟁 상황을 검증할 수 없음. 실제 저장소에서도 같은 회차와 좌석의 중복을 막아야 한다

<a id="e8"></a>

### 08. 상태 · 확정된 보류와 만료된 보류 구별

[↑ 원리 08](#p8)

좌석을 잠시 확보한 상태에서만 확정할 수 있음. 이미 확정되면 늦게 도착한 만료 처리를 무시, 먼저 완료되면 뒤늦은 확정을 무시

**먼저 볼 부분** `state = state.act(...)`에서 현재 상태가 다음 상태를 정한다

```js
// state.cjs - 요청된 동작을 현재 상태 객체에 위임
const closed = { act: (_event, _expired) => closed };
const confirmed = { act: (_event, _expired) => confirmed };
const held = {
  act(event, expired) {
    if (expired) {
      return closed;
    }
    return event === "confirm" ? confirmed : held;
  },
};

function reservation() {
  let state = held;
  return (event, expired) => {
    state = state.act(event, expired);
    return state === held
      ? "HELD"
      : state === confirmed
        ? "CONFIRMED"
        : "EXPIRED";
  };
}

const first = reservation();
const second = reservation();
console.log(first("confirm", false), first("expire", true));
console.log(second("expire", false), first("confirm", true));
```

1. `reservation()`을 두 번 부르면 각자 독립된 상태를 기억
2. 첫 번째 대상은 기한 안에 확정되어 `confirmed`가 된다. 그 뒤의 요청에서도 자기 자신을 반환한다
3. 두 번째 대상은 기한이 지나 `closed`가 된다. 뒤늦은 확정 요청을 받아도 닫힌 상태를 유지

**실행 결과** 첫 줄은 `CONFIRMED CONFIRMED`, 둘째 줄은 `EXPIRED EXPIRED`다.

여기서 `expired`라는 기한 판정값으로 만료를 결정. 실제 서비스에 신뢰할 수 있는 서버 시각과 저장된 상태를 함께 확인

<a id="e9"></a>

### 09. 커맨드 · 지연된 만료 요청 구별

[↑ 원리 09](#p9)

예전 보류를 해제하는 작업이 늦게 실행되는 동안 같은 좌석에 새 보류가 생겼음. 이전 작업으로 새 보류를 해제하면 안 된다

**확인** `expire`는 실행할 명령을 만듬. `execute`를 부르는 시점에 보류 식별자를 다시 비교

```jS
// command.cjs
const expire = (store, holdId) => ({
  execute: () => store.releaseIfCurrent(holdId),
});
const seat = {
  current: "hold-2",
  releaseIfCurrent(id) {
    if (this.current !== id) {
      return "STALE";
    }
    this.current = null;
    return "RELEASED";
  },
};
const queue = [expire(seat, "hold-1"), expire(seat, "hold-2")];
console.log(queue.map((command) => command.execute()));
```

1. 두 명령에 각각 `hold-1`과 `hold-2`가 담긴다. 만들 때는 해제하지 않음.
2. 실행 담당자는 각 명령의 `execute()`만 호출. 해제 가능 여부는 `releaseIfCurrent`가 판단
3. 현재 보류는 `hold-2`다. 첫 명령은 오래된 요청으로 처리하고 두 번째 명령만 해제.

**결과** `['STALE', 'RELEASED']`가 나옴.

명령 패턴이 실행 시점을 분리. 오래된 작업을 막는 장치는 **현재 식별자 비교**다. 이 배열은 메모리안 예시이며 별도 서버로 전송할 때 식별자 등 직렬화 가능한 데이터를 보냄

---

<a id="review"></a>

### 헷갈리기 쉬운 패턴 구별

| 비교                     | 구분                         | 예제                                                                          |
| ------------------------ | ---------------------------- | ----------------------------------------------------------------------------- |
| 팩토리와 전략            | 생성 절차와 실행 규칙        | 01번은 누가 개체를 준비하는지, 05번은 누가 금액을 계산하는지 봄               |
| 어댑터와 데코레이터      | 계약이 달라지는지 유지되는지 | 03번은 외부 결제 규약을 바꾼다. 04번은 같은 방식으로 조회하면서 캐시를 더한다 |
| 전략과 상태              | 발생한 사실과 실행할 요청    | 05번은 선택한 정책에 따라, 08번은 대상의 현재 상태에 따라 달라짐              |
| 옵서버와 커맨드          | 저장 계약과 일관성 보장      | 06번은 확정되었다고 알림. 09번은 만료 처리를 요청                             |
| 리포지토리와 동시성 제어 | 저장 계약과 일관성 보장      | 07번에서 저장을 위임하는 코드와 중복을 거부하는 코드를 각각 찾음              |

### 설명

**변경될 부분 -> 분리한 역할 -> 그대로 남은 코드 -> 감수한 비용**

### 참고자료

- [GoF 원서의 분류와 목차](https://www.informit.com/store/design-patterns-elements-of-reusable-object-oriented-9780321700742)에서 생성·구조·행위 패턴의 전체 구성을 확인할 수 있다.
- Martin Fowler의 [Repository](https://martinfowler.com/eaaCatalog/repository.html)와 [Unit of Work](https://martinfowler.com/eaaCatalog/unitOfWork.html)를 함께 읽으면 저장 접근을 맡는 역할과 변경된 객체를 추적해 반영을 조율하는 역할을 구별할 수 있다.
- Node.js의 [CommonJS 모듈 캐싱](https://nodejs.org/api/modules.html#caching)은 02번의 객체 공유 범위를 설명한다.
- Node.js의 [이벤트 API](https://nodejs.org/api/events.html)는 06번에서 리스너를 등록하고 호출하는 방식을 설명한다.
