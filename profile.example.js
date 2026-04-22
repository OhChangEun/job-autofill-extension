// profile.example.js — 템플릿 파일 (GitHub에 공개됨)
// 이 파일을 profile.js로 복사한 뒤 실제 정보로 채워서 사용하세요.
// profile.js는 .gitignore에 등록되어 있어 GitHub에 업로드되지 않습니다.

const OPENAI_API_KEY = "sk-proj-여기에_OpenAI_API_키_입력";

const profile = {
  // 기본 정보
  name: "홍길동",
  birthdate: "YYYY.MM.DD",
  email: "your-email@example.com",
  phone: "010-0000-0000",

  // 주소
  zipcode: "00000",
  address: "시/도 구/군 동/읍/면 도로명",
  address_detail: "상세주소",

  // 병역 (군필/미필/면제)
  military_status: "군필",
  military_branch: "육군/해군/공군/해병대",
  military_specialty: "병과",
  military_rank: "병장",
  military_start: "YYYY.MM.DD",
  military_end: "YYYY.MM.DD",
  military_discharge: "만기제대",

  // 학력 — 고등학교
  high_school: "고등학교명",
  high_school_location: "지역",
  high_school_start: "YYYY.MM.DD",
  high_school_end: "YYYY.MM.DD",
  high_school_type: "인문계/실업계",
  high_school_session: "주간/야간",

  // 학력 — 대학교
  school: "대학교명",
  school_location: "지역",
  major: "전공명",
  degree: "학사",
  gpa: "0.00",
  gpa_scale: "4.5",
  university_start: "YYYY.MM.DD",
  university_end: "YYYY.MM.DD",
  graduation_year: "YYYY",
  university_campus: "본교/분교",
  university_admission_type: "입학",
  major_type: "주전공/복수전공/부전공",
  major_category: "공학(컴퓨터/통신)",
  university_session: "주간/야간",

  // 경력
  experience: "신입",
  company: "회사명",
  department: "부서명",
  job_title: "직급",
  employment_type: "인턴",
  work_start: "YYYY.MM.DD",
  work_end: "YYYY.MM.DD",
  resign_reason: "계약 기간 만료",
  work_detail: "담당 업무 상세 내용을 여기에 입력하세요.",

  // 교육
  edu_name: "교육과정명",
  edu_org: "교육기관명",
  edu_start: "YYYY.MM.DD",
  edu_end: "YYYY.MM.DD",
  edu_hours: "0",
  edu_detail: "교육 상세 내용을 여기에 입력하세요.",

  // 선택형 필드
  gender: "남",
  graduation_status: "졸업",
  high_school_graduation_status: "졸업",

  // 기술
  tech_stack: "사용 기술 스택을 쉼표로 구분하여 입력하세요",

  // 자격증
  cert1_name: "자격증명",
  cert1_number: "자격증번호",
  cert1_date: "YYYY.MM.DD",
  cert1_org: "발급기관",
  cert2_name: "자격증명",
  cert2_number: "자격증번호",
  cert2_date: "YYYY.MM.DD",
  cert2_org: "발급기관",
  certifications: "자격증1, 자격증2",

  // 자기소개 / 지원동기
  motivation: "지원동기 및 자기소개를 여기에 입력하세요.",

  // 포트폴리오
  portfolio: "https://github.com/your-username",
};
