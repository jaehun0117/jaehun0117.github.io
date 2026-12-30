// 내용을 바꿀 때는 이 파일만 고치면 됩니다.
// 사진: 저장소에 images 폴더를 만들어 올리고, photo에 "images/파일이름.jpg"를 적으세요.
const PROFILE = {
  name: "정재훈",
  email: "",            // 비워 두면 화면에 나오지 않습니다
  slogan: "우주 좋아 청년",
  photo: "",            // 예: "images/me.jpg"
  education: ["국립창원대학교", "기계공학부 스마트제조융합전공"],

  interests: [
    { title: "우주", text: "어쩌고" },
    { title: "기계", text: "저쩌고" },
    { title: "AI", text: "블라블라" },
  ],

  // 항목 하나: { title: "제목", photos: ["images/a.jpg", ...최대 4장], text: "짧은 설명" }
  activities: [
    {
      id: "research", title: "연구",
      items: [
        {
          title: "KSP 피지컬 AI",
          photos: ["images/ksp-1.jpg", "images/ksp-2.jpg", "images/ksp-3.jpg", "images/ksp-4.jpg"],
          text: "AI가 정한 목표를 따라 서보가 슬라이드를 밀어 게임(KSP) 로켓의 스로틀을 조종합니다. 아래 두 그림은 시각화입니다.",
        },
      ],
    },
    {
      id: "training", title: "교육",
      items: [
        {
          title: "화낙 로봇 운용 교육 (한국화낙)",
          photos: ["images/fanuc.jpg"],
          text: "티칭 펜던트 조작, 프로그램 작성, 좌표계 설정",
        },
      ],
    },
    {
      id: "contest", title: "대회",
      items: [
        {
          title: "2025 지능로봇 Challenge 경진대회 우수상",
          photos: ["images/robot-award.jpg"],
          text: "2025 지능로봇 Challenge 경진대회에서 우수상을 받았습니다.",
        },
      ],
    },
  ],
};
