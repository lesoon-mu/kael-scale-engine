# FILE_MAP — 아르델 대륙 외전: 카엘 델의 저울 (No-Build WebGL2 2D 엔진)

모든 JS 모듈은 `window.KAEL` 단일 네임스페이스로 연결되며 빌드 도구 없이 동작합니다.

## 1. 루트 · 스타일 · 로컬 라이브러리
- `index.html` — 메인 엔트리 (`#gameCanvas` PixiJS v8 WebGL2 + `#hudCanvas` + 반응형 DOM 오버레이, 외부 CDN 0개)
- `manifest.json` — PWA / Android WebView 매니페스트
- `.gitignore` — OS/캐시 및 폐기된 3D 바이너리(`.fbx`/`.blend`/`.glb`) 업로드 방지
- `README.md` — GitHub 루트 안내서
- `실행하기.bat` — Windows 로컬 원클릭 실행기 (`python -m http.server 8095`)
- `css/style.css` — 5종 화면비(`1:1`~`21:9`), 로컬 폰트 변수(`--font-sans: Pretendard`, `--font-serif: Gowun Batang`, `--font-display: Cinzel`), 연대기·듀얼 버스트 컷신·스킬트리·키바인드 UI
- `lib/pixi.min.js` — PixiJS v8.24.0 공식 브라우저 번들 (MIT, `lib/LICENSE-PIXI.txt`)
- `lib/howler.min.js` — Howler.js v2 공식 브라우저 번들 (MIT, `lib/LICENSE-HOWLER.txt`)

## 2. 데이터 모듈 (`js/data_*.js`)
- `js/data_anim.js` — 초상화 15종(`PORTRAITS`), 스킬 아이콘 18매핑, A+C VFX 플립북 7종, 스프라이트 94장 메트릭(`kael` 49f · `silas` 9f · `rohan` 9f · `markus` 7f · `darius` 6f · `corbin` 6f · `scout`/`crossbow`/`trapper`/`shield` 각 2f, 전원 `nativeFacing: 1`) 및 프레임 리졸버(`resolveLegacyFrameIndex`)
- `js/hd8_manifest.js` — 구 HD8 폴백 스텁 (`enabled: false` 고정, 404 0건 유지)
- `js/data_skills.js` — 저울 밸런스 10스킬 자유 편성 듀얼 트리(신속 1H 5종 + 파쇄 2H 5종 · 고정 슬롯 없음 · A/B 특성) · 선택 각성 2종(`적월 일섬`/`천강 양단`) · `BUILD` 세이브(`kael_build_v055`)
- `js/data_vfx.js` — WebGL2 광원·수면반사·충격굴절·검기 3팔레트(`arben`/`iron`/`forest`)·광원 품질 3단(`high`/`medium`/`low`) 튜닝 수치 (`kael_view_v045`)
- `js/data_story.js` — 18인 편성표(`CHARACTERS`), 프롤로그·Stage 1~4 도입/분기/보스 대사, 3대 파생 루트(`reform`/`rift`/`silver`), 5대 정본 엔딩 완전판(클로징 컷신·양피지 3문단·카엘 인용구·10년 후 8인 후일담), 세이브 코덱스 4종 훅(`codexHooks`), `resolveDerivedRoute()` & `resolveCanonicalEnding()`
- `js/data_stage1.js` — 월드 물리 상수(`Z_MIN=442..656`, `GRAVITY=2150`), 적 스탯(`ENEMY_DEFS`), 연습장 및 Stage 1 ZONE 1 웨이브 1~2·증원·프롭 배치

## 3. 엔진 코어 모듈 (`js/*.js`, `index.html` 로드 순)
- `js/input.js` — PC 기본(`X/D/A/S/Q/W/E/Space/R/Esc`, `kael_keybind_v050`) + 양손 클래식 + Xbox/Nintendo 10버튼(`ardel_v09_swapab`) + 안드로이드 지문센서 더미 자동 제외 + 0.145s 입력 버퍼 + 터치패드
- `js/audio.js` — Howler.js 로컬 CC0 `.wav` 15종 + Web Audio D-minor 전투 BGM + 듀얼 럼블(`ardel_v03_vib`)
- `js/sim_core.js` — 60Hz 고정 2.5D `(X, Y, Z)` 물리, 3D AABB(`boxesOverlap3D`), 균열/기폭 계산, 검끝 궤적 큐(`G.tipTrails` · `addTipTrail()`), 화약통 강행 밀기·폭발, 저스트 패링, 적 AI, ZONE 1 진행
- `js/sim_actions.js` — 카엘 한손 4연타(균열 축적), 양손 강공·파생(기폭), 질주 관통·강행 돌파, 10종 스킬 타임라인(A/B 특성 분기), 선택 각성 2종
- `js/shaders_vfx.js` — PixiJS v8 GLSL 300 es 셰이더 (`AtmosphereFilter`: 12점 동적 광원·수면 반사·공기 압력 굴절 / `FighterFxFilter`: 피격 플래시·중독·림라이트)
- `js/render_pixi.js` — PixiJS v8 WebGL2 월드 렌더러, Hor+ 카메라, Y-Sort, 2패스 테이퍼 베지어 검끝 리본(`normal` 블렌드), A+C 2×2 플립북, 4레이어 빗줄기·물보라
- `js/render_hud.js` — `#hudCanvas` 오프라인 폰트 HUD(`Pretendard` 수치·쿨타임·소형 라벨 / `고운바탕` 배너·대사 / `Cinzel` 랭크·영문), 4스킬+각성+양손강공 바, 현장 대사, 각성 컷인, 판정선 디버그
- `js/ui.js` — 양피지 연대기, 듀얼 버스트 컷신(0.5초 홀드 스킵 · 초상화 없는 조연 화자 정상 처리), `playEndingSequence()`, 스킬트리, 키/패드 설정, 검기 톤·광원 품질·화면비 토글, 정산
- `js/main.js` — 초기화 및 고정 60Hz Accumulator 메인 루프

## 4. 에셋 (`assets/`) · 2D 제작 스크립트 (`tools/`) · 문서 (`doc/`)
- `assets/sprites/` — 2D 회화풍 RGBA `.webp` **94종** (`kael` 49 · `silas` 9 · `rohan` 9 · `markus` 7 · `darius` 6 · `corbin` 6 · `scout`/`crossbow`/`trapper`/`shield` 각 2)
- `assets/portraits/` — 대화 초상화 `.webp` **15종** (전 출연진 14인 + `kael_cutin` 다크 배경 회화풍 고화질 100% 통일 완료 · `320×360` / `320×382`)
- `assets/fonts/` — SIL OFL 1.1 오프라인 `.woff2` **10종** (`Pretendard` 400/500/700 · `Gowun Batang` 400/700 · `Cinzel` 600/700/800, 총 1.68 MB) + `fonts.css` + 라이선스 3종
- `assets/audio/` — CC0 `.wav` **15종** (타격·패링·강행 돌파·폭발·빗소리 루프)
- `assets/icons/` (13), `assets/vfx/` (7), `assets/bg/` (`arben.webp` 1)
- `tools/` — 2D 누끼·비율 일괄 변환 Python 스크립트(`convert_boss_sprites.py`, `convert_combat_sprites.py`, `convert_run_sprites.py`) 및 제미나이/나노바나나 복붙 프롬프트 팩(`boss_and_portrait_prompts.txt`, `portraits_11_prompts.txt`, `atk_*_prompts.txt`, `run_motion_prompts.txt`, `muse_3d_handoff_prompt.txt`)
- `doc/` — `HANDOFF.md`, `FILE_MAP.md`, `PROJECT_RULES.md`
