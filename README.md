# job-autofill-extension

채용 지원서 폼을 AI가 자동으로 분석하여 입력해주는 Chrome 확장 프로그램

---

## 프로젝트 소개

채용 지원 시 사이트마다 이름·학력·경력·자격증 등 동일한 정보를 반복 입력해야 하는 불편함을 해소하기 위해 만든 개인 도구입니다.  
버튼 한 번으로 현재 페이지의 폼 구조를 분석하고, AI가 각 필드에 맞는 값을 자동으로 채워줍니다.

---

## 문제 상황

- 채용 사이트마다 동일한 항목(이름·주소·학력·경력 등)을 반복 입력해야 함
- 사이트별로 필드 구조와 이름이 달라 단순 자동완성으로는 정확한 매핑 불가
- React/Vue 기반 SPA 채용 폼은 `el.value = ...` 직접 할당만으로는 컴포넌트 상태가 업데이트되지 않음

---

## 해결 방법

1. DOM을 스캔해 각 필드의 label, placeholder, name, aria-label, 인접 텍스트를 수집
2. GPT-4o-mini에 필드 메타데이터와 프로필 키 목록을 전달 → 매핑 결과를 JSON으로 수신
3. React/Vue controlled input 대응: native prototype setter + input/change/keyup 이벤트 강제 dispatch
4. API 응답 후 SPA 재렌더링으로 DOM 참조가 무효화될 수 있어, 응답 수신 직후 DOM을 재스캔하여 신선한 element 참조로 입력

---

## 담당 역할

개인 프로젝트 (기여도 100%)

- DOM 스캔 및 필드 메타데이터 추출 로직 설계·구현
- OpenAI API 연동 및 프롬프트 설계 (필드 인덱스 → 프로필 키 이름 매핑 방식)
- 입력 타입별 처리 구현: text, textarea, select, radio, checkbox
- Chrome Extension Manifest V3 구조 설계 및 popup UI 구현
- 개인정보 보호를 위한 profile.js gitignore 처리 및 example 템플릿 제공

---

## 기술 스택

| 분류 | 기술 |
|---|---|
| 플랫폼 | Chrome Extension (Manifest V3) |
| 언어 | Vanilla JavaScript (ES2020+) |
| AI | OpenAI GPT-4o-mini (Chat Completions API) |
| API | Chrome Extensions API (tabs, scripting, runtime) |

---

## 주요 기능

- **폼 자동 스캔**: 페이지 내 모든 입력 필드를 수집하고 레이블·컨텍스트 정보를 추출하여 AI에 전달
- **AI 필드 매핑**: GPT-4o-mini가 필드 구조를 분석해 프로필 키와 자동 매핑 — 사이트 구조에 무관하게 동작
- **SPA 호환 입력**: React·Vue controlled component 상태를 정상 업데이트하도록 native setter 및 이벤트 dispatch 처리
- **프로필 로컬 관리**: 개인정보는 profile.js에 로컬 저장하며 GitHub 업로드 차단 (.gitignore 적용)

---

## 성과

- 채용 지원 시 기본 정보 입력 과정을 수동 타이핑에서 버튼 1회 클릭으로 단축
- React 기반 채용 폼(사람인, 잡코리아 등)에서도 정상 입력 동작 확인
- GPT-4o-mini 사용으로 매핑 요청당 비용 최소화 (약 $0.0003 수준)

---

## 배운 점

- React/Vue controlled component에 외부에서 값을 주입하려면 native prototype setter와 합성 이벤트 dispatch 조합이 필요함을 확인
- AI에게 "값을 반환하라" 대신 "키 이름을 반환하라"는 방식으로 프롬프트를 설계하면 hallucination 리스크를 줄이고 결과 안정성을 높일 수 있음
- SPA 환경에서 비동기 API 응답 후 DOM이 재렌더링되면 기존 element 참조가 무효화되므로, 응답 후 DOM을 재취득해야 함

---

## 설치 및 사용 방법

1. 저장소 클론
   ```bash
   git clone https://github.com/OhChangEun/job-autofill-extension.git
   ```

2. `profile.example.js`를 `profile.js`로 복사 후 개인 정보 및 OpenAI API 키 입력

3. Chrome `chrome://extensions` → 개발자 모드 활성화 → 압축해제된 확장 프로그램 로드 → 프로젝트 폴더 선택

4. 채용 사이트 지원서 페이지에서 확장 프로그램 아이콘 클릭 → **AI 자동 입력** 버튼 클릭
