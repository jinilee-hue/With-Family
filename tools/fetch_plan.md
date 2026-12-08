# Lesson Plan 다시 받기 (로그인 필요)

1. Orca 브라우저에서 https://devconstella.polarislabs.ai.kr/contents?tab=toc 를 열고 Polaris 계정으로 로그인
2. 같은 탭에서 (orca CLI):
   orca eval --page <id> --expression "fetch('/api/v1/content/lessons/FP.K.U1L1/flow',{credentials:'include'}).then(r=>r.text())" --json
   → result.value 를 data/constella/FP.K.U1L1.flow.json 으로 저장 (contents · toc 도 같은 방식: /lessons/FP.K.U1L1/contents, /toc?book=FP&level=K)
3. uv run --with pillow python tools/build_plan.py  → js/plan.js + assets/thumbs/
콘텐츠 주소(devconstella-content, file.koreapolyschool.com, github.io)는 로그인 없이 열리고 iframe 으로 넣을 수 있다(2026-12-08 확인).
