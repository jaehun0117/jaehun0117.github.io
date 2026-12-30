// 내용을 바꿀 때는 이 파일만 고치면 됩니다.
// 값이 빈 문자열("")이거나 목록이 비어 있으면 화면에 나오지 않습니다.
const PROFILE = {
  name: "정재훈",
  headline: "",
  intro: "안녕하세요, 정재훈입니다. 제 포트폴리오를 방문해 주셔서 감사합니다.",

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
  ],
};
