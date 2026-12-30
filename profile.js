// 내용을 바꿀 때는 이 파일만 고치면 됩니다.
// 값이 빈 문자열("")이거나 목록이 비어 있으면 화면에 나오지 않습니다.
const PROFILE = {
  name: "정재훈",
  headline: "국립창원대학교 기계공학부 스마트제조융합전공",
  intro: "",   // 한두 문장 자기소개

  contacts: [
    { label: "이메일", text: "", url: "" },   // url 예: "mailto:아이디@example.com"
    { label: "GitHub", text: "", url: "" },   // url 예: "https://github.com/아이디"
  ],

  sections: [
    {
      title: "학력",
      items: [
        { period: "", title: "국립창원대학교", detail: "기계공학부 스마트제조융합전공" },
      ],
    },
    {
      title: "교육 이수",
      items: [
        { period: "", title: "화낙 로봇 운용 교육 (한국화낙)", detail: "티칭 펜던트 조작, 프로그램 작성, 좌표계 설정" },
      ],
    },
    {
      title: "특허",
      items: [
        // 공개 전에 출원 상태와 공개 가능 범위를 확인하세요.
        { period: "", title: "우주발사체 엔진 회수 관련 특허", detail: "국내 특허 진행, PCT 국제출원" },
      ],
    },
    {
      title: "병역",
      items: [],   // 예: { period: "2025.00 – 2026.00", title: "군 복무", detail: "" }
    },
  ],
};
