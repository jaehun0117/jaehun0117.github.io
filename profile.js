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

  // 항목은 { title, detail, photo } 형태로 원하는 만큼 추가하세요
  activities: [
    {
      id: "research", title: "연구",
      items: [
        { title: "KSP 피지컬 AI: 실물 장치", detail: "서보가 팔로 슬라이드 센서를 움직이는 스로틀 1축", photo: "images/ksp-1.jpg" },
        { title: "팔과 슬라이드 센서", detail: "3D 프린팅 부품과 서보 조립", photo: "images/ksp-2.jpg" },
        { title: "시스템 구성 (시각화)", detail: "AI → 컴퓨터 → 아두이노·모터 → 게임 KSP", photo: "images/ksp-3.jpg" },
        { title: "모터로 밀고 센서로 읽기 (시각화)", detail: "목표값과 센서값의 차이를 줄이는 되먹임 제어", photo: "images/ksp-4.jpg" },
      ],
    },
    {
      id: "training", title: "교육",
      items: [
        { title: "화낙 로봇 운용 교육 (한국화낙)", detail: "티칭 펜던트 조작, 프로그램 작성, 좌표계 설정", photo: "images/fanuc.jpg" },
      ],
    },
    {
      id: "contest", title: "대회",
      items: [
        { title: "2025 지능로봇 Challenge 경진대회 우수상", detail: "", photo: "images/robot-award.jpg" },
      ],
    },
  ],
};
