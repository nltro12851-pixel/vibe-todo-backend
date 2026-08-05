# Todo 스키마 설계

작성일: 2026-08-03

## 목적

할일을 입력하면 저장하는 앱의 데이터 저장 구조를 정의한다.

## 배경

이 프로젝트는 이미 `mongoose`로 MongoDB에 연결한다 (`index.js`). MongoDB에는 관계형 DB의
테이블이 없고, 컬렉션과 Mongoose 스키마가 그 역할을 한다. 따라서 "테이블"은 `todos` 컬렉션과
그것을 정의하는 Mongoose 스키마로 구현한다.

## 스키마

파일: `models/Todo.js`
컬렉션: `todos` (mongoose가 모델명 `Todo`를 자동 복수화)

| 필드 | 타입 | 제약 | 설명 |
|---|---|---|---|
| `title` | String | required, trim | 할일 내용 |
| `done` | Boolean | default `false` | 완료 여부 |
| `dueDate` | Date | 선택 | 마감일. 없으면 필드 자체가 저장되지 않는다 |
| `priority` | String | enum `low`/`medium`/`high`, default `medium` | 우선순위 |
| `createdAt` | Date | 자동 | `timestamps: true` |
| `updatedAt` | Date | 자동 | `timestamps: true` |

## 결정 사항

- **`title`에 `trim`을 건다.** 공백만 입력한 경우 trim 후 빈 문자열이 되어 `required`에 걸린다.
- **`dueDate`에 기본값을 주지 않는다.** `default: null`을 주면 "마감일 없음"이 `null`과
  `undefined` 두 형태로 갈려서 조회 조건이 복잡해진다.
- **`priority`는 문자열 enum이다.** DB를 직접 열어봐도 값이 읽히는 쪽을 택했다. 대신
  사전순 정렬(high → low → medium)이 의미 순서와 다르므로, 우선순위 정렬은 서버에서
  순서를 매핑해 처리한다.
- **`timestamps: true`를 쓴다.** 직접 관리하면 수정 시 `updatedAt` 갱신을 빠뜨리기 쉽다.
- **`index.js`는 수정하지 않는다.** 모델을 실제로 사용하는 라우트를 만들 때 import를 추가한다.

## 범위 밖 (의도적으로 제외)

- `title` 길이 제한: 실제 상한을 모르는 상태에서 숫자를 정하면 근거 없는 제약이 된다.
- 인덱스: 정렬/필터 라우트가 생긴 뒤 실제 쿼리를 보고 붙인다.
- 소프트 삭제(`deletedAt`): 삭제 요구사항이 아직 없다.
- 사용자별 분리(`owner` 참조): 로그인 기능이 없다.

## 검증 기준

1. `title`만 넣고 저장 → `done === false`, `priority === 'medium'`, `createdAt` 존재
2. `title` 없이 저장 → `ValidationError`
3. `priority: 'urgent'` 저장 → `ValidationError`
4. `title: '   '` 저장 → `ValidationError` (trim 동작 확인)
