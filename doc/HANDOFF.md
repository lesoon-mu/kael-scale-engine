# HANDOFF — 아르델 대륙 외전: 카엘 델의 저울 (`v0.8 Beta · GitHub 배포판`)

> **기준일:** 2027-01-02  
> **엔진 노선:** 2D 회화풍 다크 판타지 단독 (No-Build 순수 HTML/CSS/JS + PixiJS v8.24.0 WebGL2 + Howler.js + 오프라인 로컬 폰트/WAV, 외부 CDN **0개**)

---

## 1. v0.8 베타 완성 항목 (Verified)

### 1-1. 캠페인 · 스테이지 · 서사 완결
- **Stage 1 ~ Stage 4 전체 캠페인 연결 & 5대 정본 엔딩(`playEndingSequence`) 완결:**
  - `Stage 1` 아르벤 뒷골목 (`arben.webp`, 가을비 · Wave 1~2 + A/B 갈림길 실라스/로한)
  - `Stage 2` 철등 산맥 겨울 우회로 (`stage2_iron.webp`, 눈발·용광로 불티 · 마르쿠스)
  - `Stage 3` 마르 지하문 & 벨문 숲 (`stage3_forest.webp`, 숲 안개·낙엽 · 다리우스+실라스 듀오)
  - `Stage 4` 남부 항구 & 중앙 의회 대광장 (`stage4_harbor.webp`, 폭풍·원거리 번개 · 코르빈 → 로한 2P)
- **챕터 전환 시네마틱 커튼 (`G.mode === 'transition'`):** 스테이지 진입 시 암전 + `CHAPTER I~IV` 로마숫자·지역명·부제·환경 연출.
- **스테이지 간 야영지 정비 (`#campOverlay`):** Stage 1~3 클리어 후 다음 스테이지 배경 미리보기·전술 브리핑·신규 해방 스킬/SP 확인 + 초보/중급/고수 원클릭 편성·스킬트리 직접 조정·수동 저장 후 출정.
- **전통 게임형 풀스크린 타이틀 (`#titleOverlay`):** 전용 키아트(`title_bg.webp`) + 수직 커서 메뉴 + 인라인 `◄ 난이도 ►` + 설정/조작/챕터 테스트 모달(`#settingsOverlay`) 분리.

### 1-2. 전투 · 보스전 · 콤보 수련장 · 저장
- **저울 밸런스 전투:** 한손 4연타(`X`, 제자리 정지 타격 · 방향키 입력 시 전진) 균열 축적 ↔ 양손 강공·파생(`D`) 균열 기폭, 손그림 붓터치 플립북 검기(`vfx_slash_*`) 1:1 칼끝 정렬.
- **4단계 난이도 & 회차 플레이(NG+):** `초보 용병(1.0×)` / `베테랑 용병(1.8×)` / `용병 대장(2.8×)` / `고독한 늑대(4.2×)` + 클리어 보상 SP 및 회차당 공격력 `+8%`(최대 `+24%`)·각성 수급 `+10%`(최대 `+30%`).
- **보스전 기믹 & GPU 실루엣 셰이더 (`js/shaders_vfx.js`):**
  - 8방향 알파 컨투어 실루엣 아웃라인 셰이더 (`FighterFxFilter`, 원시 벡터 도형 0개): 슈퍼아머(황금), 공격 예고(적홍), 기상 무적(은백).
  - 보스 전용 중력 보정, 강제 기상·반격 태세(충격 굴절·돌파편·무적 점멸), 2인 이상 보스 교대 협공 AI, 보스 HP바 상태 뱃지 + 강제기상 저항 게이지.
- **다운 무적 & 즉시 기상:** 플레이어 다운(`down`) 중 완전 무적, `X`/`A`/`Space` 즉시 기상(`quickstand`, `0.85~0.92s` 무적) 및 자연 기상 후 `0.75s` 무적 보장.
- **각성 게이지 밸런스:** 초기치 `10%`, 전투 중 자연 수급 `+0.40%/초`, 타격·다수 체감 상한 적용, **HP 회복 보급품 섭취 시 `+35 HP` + 각성 `+18%`**.
- **콤보 수련장 & 자유 연습장:** 타이틀 직결 콤보 수련장(초보·중급·고수 5종 트라이얼 실시간 스텝 체크 + `COMBO CLEAR!`) + 자유 연습장(허수아비 정지/AI 전투 · 5대 보스/듀오 소환 · 4종 배경 전환).
- **저장 시스템 (`js/save.js`):** 챕터 진입·클리어 자동저장 1슬롯 + 수동저장 3슬롯 (`kael_saves_v070`).

### 1-3. 그래픽 · 오디오 · 오프라인 자산
- **배경 5종 (`assets/bg/`):** `title_bg.webp`, `arben.webp`, `stage2_iron.webp`, `stage3_forest.webp`, `stage4_harbor.webp` (전부 `1280×720`)
- **스프라이트 94장 (`assets/sprites/`):** 카엘 49f(머리/얼굴 잔여 배경 픽셀 완전 정리) + 5대 보스 37f + 일반몹 4종 8f
- **초상화 15종 (`assets/portraits/`):** 14인 다크 회화풍 통일 완료 (`kael_cutin.webp` 포함)
- **오디오 15종 (`assets/audio/`):** 전체 WAV DC/클릭 노이즈 제거 리마스터링 + 8초 스테레오 빗방울 루프(`rain_loop.wav`), BGM/빗소리/효과음 개별 토글
- **로컬 폰트 3종 (`assets/fonts/`):** `Pretendard`, `Gowun Batang`, `Cinzel` (SIL OFL)

---

## 2. GitHub 업로드 & Pages 배포 절차
1. `kael-scale-v0.8-beta-github.zip`을 원하는 빈 폴더에 압축 해제합니다.
2. GitHub 저장소로 푸시합니다:
   ```powershell
   git init
   git branch -M main
   git add .
   git commit -m "release: v0.8 beta (4 stage backgrounds, classic title, camp, combo dojo, boss silhouette shader, save slots)"
   git remote add origin https://github.com/<본인ID>/<레포이름>.git
   git push -u origin main
   ```
3. GitHub 저장소 → **Settings → Pages** → Branch: `main` / `/ (root)` 저장 → 1~2분 후 배포 URL 접속.
4. `index.html`에 `?v=083` 캐시 버스팅 쿼리와 `.nojekyll`이 포함되어 있어 추가 설정 없이 바로 동작합니다.
