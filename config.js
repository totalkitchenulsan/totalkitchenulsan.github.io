/* 가게 정보 - 여기만 고치세요. */
var SHOP_CONFIG={
  ENDPOINT:'https://script.google.com/macros/s/AKfycbwEXVGINH85pjk3Ns5SRrZaeVcgjjjCJBHuX7fu24RJtwIjpQMC7qdPEiP8XBj6pztrVw/exec',            /* 접수 받는 주소(구글 시트 웹 앱 URL). 비워 두면 시험 모드(전송 없음)입니다. */
  PHONE:'',               /* 문의전화 (관리자 모드에서 바꾸면 그 값이 우선합니다). 비워 두면 버튼이 숨겨집니다. */
  HOURS:'',               /* 상담 시간(선택) 예) 평일 9시~18시 */
  ADMIN_DEMO_PW:'demo',   /* 시험 모드에서만 쓰는 관리자 비밀번호. 실제 운영에서는 서버에서 확인합니다. */
  BUSINESS:{name:'',rep:'',no:'',addr:''}   /* 사업자 정보(상호·대표·사업자번호·주소). 채우면 화면 맨 아래에 표시됩니다. */
};
