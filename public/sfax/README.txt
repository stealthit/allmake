STEALTH | SMART FACTORY AX

스텔스인터렉티브가 총괄하는 제조 솔루션 소개 사이트입니다.
운영 경로: https://www.stealthinteractive.co.kr/sfax

- 여섯 솔루션의 화면 예시를 누르면 해당 솔루션의 체험 창이 열립니다.
- 체험 창의 메뉴·표·필터·버튼·3D 장면은 코드로 구현되어 있습니다.
- 체험 데이터는 브라우저 안에서만 바뀌며 실제 설비·고객 시스템과 연결되지 않습니다.
- 체험 창은 닫기 버튼과 Escape로 닫을 수 있으며 선택한 예시로 초점이 돌아갑니다.
- PDF는 표지·협업 방식·여섯 솔루션·마지막 안내로 구성한 4쪽 자료입니다.
- 상담 폼은 /api/sfax-inquiry를 통해 서버 SMTP로 전송합니다.
- 수신처는 min@stealthinteractive.co.kr로 고정되어 있습니다.
- SMTP가 수신처를 접수한 경우에만 전송 완료를 표시합니다. 실패하면 입력을 유지합니다.
- 입력 형식·길이·요청 출처를 검증하고 반복 전송을 제한합니다.

콘텐츠 원본: tools/sfax/solutions.json
소개서 제작: tools/sfax/build_brochure.py
기존 PDF 다운로드 경로도 동일한 최신 자료를 제공합니다.
폰트 및 3D 라이브러리의 라이선스 고지는 assets 안에 유지합니다.
