# HANDOFF — 아르델 대륙 외전: 카엘 델의 저울 (2D 회화풍 풀에셋 · GitHub 테스트 판)

> **기준일:** 2026-12-31  
> **엔진 방향 확정:** **2D 회화풍(세미-리얼 다크 판타지) 단독 노선 확정** (기존 3D/Blender/Mixamo HD8 파이프라인 및 530MB 대용량 바이너리 전면 폐기·정리 완료)  
> **배포 규격:** No-Build 순수 HTML/CSS/JS + 로컬 `lib/pixi.min.js`(PixiJS v8.24.0 WebGL2) + `lib/howler.min.js` · **외부 CDN 0개** · **전체 용량 6.61 MB (197개 파일)**

---

## 1. 현재 완료된 범위 (Verified Ground Truth)

### 1-1. 전투 시스템 & 키 배치 (`js/data_skills.js`, `js/sim_core.js`, `js/sim_actions.js`, `js/input.js`)
- **핵심 전투 루프 — 저울 밸런스(균열 1H ↔ 파쇄 2H):**
  - **한손 약공 (`X` · 4연타 / 질주 관통):** 빠른 속도로 적에게 **균열(Fissure)** 스택 축적 (최대 3중첩).
  - **양손 강공 (`D` · 2연 강참 / 약공 중 `X-X-D` · `X-X-X-D` 파생):** 쌓인 균열을 **기폭(Shatter)**해 최대 피해 +60% 및 HP 회복.
  - **10종 자유 장착 듀얼 스킬 트리 (`kael_build_v055`, 고정 슬롯 0개, 전 스킬 A/B 특성 분기):**
    - 신속 1H 5종: `질풍 발도(wolf_rush)`, `교차 일섬(cross_draw)`, `사각 침투(shadow_step)`, `초승 검파(crescent_wave)`, `철혈 연무(scar_flurry)`
    - 파쇄 2H 5종: `단두 강참(guillotine_cleave)`, `쇄도 긁기(ground_ripper)`, `파쇄 횡참(whirl_cleave)`, `지축 파쇄(earth_shatter)`, `철벽 역타(iron_counter)`
    - 선택 각성 2종 (`R` / Select): `적월 일섬(awake_moon)` / `천강 양단(awake_guillotine)`
  - **방어·기동:** 회피/퀵스탠딩(`A`), 가드/저스트 패링(`Space` · 0.25초 · 투사체 반사 · +10 HP), 좌우 2연타 질주(**강행 돌파** / 저스트 시 **쇄도 돌파**) + 화약통 강행 밀기·벽면/적 충돌 폭발.
- **PC 기본 키 배치 (`kael_keybind_v050`):**
  - 이동: 방향키(2연타 질주) | 약공 `X` | 강공 `D` | 회피 `A` | 가드·패링 `Space` | 스킬 4슬롯 `S` / `Q` / `W` / `E` | 각성 `R` | 메뉴·스킵(0.5초 홀드) `Esc`
  - 양손 클래식(`WASD` + `J/K/L/U/I/O/P/H`), Xbox/Nintendo 게임패드 10버튼(안드로이드 지문센서 더미 자동 제외), 모바일 터치패드 지원.

### 1-2. 2D 회화풍 스프라이트 에셋 전체 완성 (총 94장 · `assets/sprites/*.webp`)
| 구분 | 스프라이트 키 | 프레임 수 | 내용 및 특이사항 |
|---|---|---:|---|
| **주인공** | `kael` | **49장** (`0..48`) | 대기/걷기/가드/도약 + 질주 6장(`30..35`) + 오른손 통일 한손 5장(`36..40`) + 양손 6장(`41..43, 46..48`) + 피격 2장(`44..45`). 스미어 프레임(`12/16/23`) 재생 제외, `kael_18` 별표 워터마크 역산 제거 완료. |
| **Stage 1-A / 3 / 파생② 보스** | `silas` | **9장** (`00..08`) | 실라스 밀 — 대기 · 교차질주 2 · 석궁 정조준→발사반동 · 단검돌진 · 공중백스텝 사격 · 2P ‘잿빛 밤의 사냥’ 쌍단검 기습 · 피격 그로기. |
| **Stage 1-B / 4 최종 보스** | `rohan` | **9장** (`00..08`) | 로한 오르 — 1P 대기·전진·철벽가드·방패돌진·횡베기·강참 + **2P ‘백 년의 철권’ 방패 해제 양손 대검 2장(`06`·`07`)** · 방패 파괴 그로기. |
| **Stage 2 보스** | `markus` | **7장** (`00..06`) | 마르쿠스 라르 — **4.5~5등신 정통 드워프 비례(`h=140 × 1.22 = 171px`)** · 증기 해머 대기·돌격·풀차지·내려찍기·횡베기 + **2P ‘용광로 과열’ 밸브 개방 포효(`05`)** · 피격. |
| **Stage 3 / 파생② 보스** | `darius` | **6장** (`00..05`) | 다리우스 파르 — 다크엘프 대기·낮은질주·독병투척(`02` 공중 분리 병 제거 완료)·쌍단검 X베기·후방 공중도약·피격. |
| **Stage 4 / 파생③ 보스** | `corbin` | **6장** (`00..05`) | 코르빈 넬 — 제독 대기·전진·화승권총 조준·사브르 돌진횡베기·사브르 올려베기·피격. |
| **일반 · 정예 몹 4종** | `scout`, `crossbow`, `trapper`, `shield` | **8장** (각 2장) | 뮤즈 `baldra_M1-M4` 채택. 전원 `nativeFacing: 1` 통일 + 대기(`00`)↔공격(`01`) 연동. 시나리오 중간보스 3인(`그레이브`·`베른`·`발렌`) 정예 변종 겸용. |

- 모든 보스 5인 + 일반 몹 4종은 `js/data_anim.js`의 `PIXEL_SPRITES_DEF`와 `resolveLegacyFrameIndex()`에 메트릭(`w`, `h`, `anchorX`, `hurtbox`)과 모션 매핑까지 등록 완료.

### 1-3. 그래픽 · VFX · 폰트 · 서사 DB
- **검끝 궤적 이펙트 (`G.tipTrails` · `addTipTrail()`):** 단순 기하학 도형 이펙트 전면 제거, `normal` 알파 블렌드 2패스 먹선 테이퍼 베지어 리본으로 교체. 한손 평타는 절제된 은민트 검끝 궤적, 양손·스킬은 검기 외곽 정렬 금빛 궤적 + `쇄도 긁기` 지면 스파크.
- **WebGL2 광원 (`js/shaders_vfx.js`, `js/data_vfx.js`):** `AtmosphereFilter`(최대 12점 동적 점광원·젖은 석판 수면 반사·공기 압력 굴절·품질 3단 `상/중/경량`) + `FighterFxFilter` + A+C 2×2 플립북 7종 + 검기 3팔레트(`arben`/`iron`/`forest`).
- **오프라인 로컬 폰트 3종 (`assets/fonts/`, 총 1.68 MB, SIL OFL 1.1):**
  - `Pretendard` (400/500/700): UI·버튼·키바인드·스킬 설명·인게임 HUD 쿨타임/소형 라벨
  - `Gowun Batang` (400/700): 프롤로그/엔딩 양피지 연대기·대화창 대사·타이틀·스킬 콜아웃
  - `Cinzel` (600/700/800, 45KB): 영문 랭크(`SSS`)·`JUST PARRY`·영문 서브타이틀
- **통합 시나리오 바이블 DB (`js/data_story.js`, `js/ui.js`):**
  - 18인 편성표(`CHARACTERS`), Stage 1~4 도입 컷신·갈림길·보스 대사, 3대 파생 루트(`reform`/`rift`/`silver`), **5대 정본 엔딩 완전판**(`N-475`·`N-138`·`N-249`·`N-257`·`N-280`: 클로징 컷신 + 양피지 3문단 + 카엘 마무리 대사 + 10년 후 8인 후일담), 세이브 코덱스 4종 훅(`codexHooks`), `KAEL.UI.playEndingSequence()`, 무명/초상화 없는 조연 화자(`베른`·`발렌`·`그레이브`·`헤인`) 점등 처리 반영 완료.
- **초상화 (`assets/portraits/`, 14인 · 15종 100% 통일 완료):**
  - 전 출연진 14인(`kael`·`kael_cutin`, `bran`, `silas`, `rohan`, `markus`, `darius`, `corbin`, `garen`, `servan`, `dorhan`, `isolde`, `elio`, `mira`, `theo`) **다크 배경 회화풍 고화질(`320×360`, 컷인 `320×382`, 각 23~32KB) 100% 교체·통일 완료** (`kael_scale_portraits_11.zip` 무손실 PNG + 기존 확정 3인 병합, 워터마크·흰 배경 0건).

---

## 2. 아직 미구현 / 남은 작업 (정직한 현재 한계)

현재 **플레이 가능한 구간은 `연습장`과 `Stage 1 ZONE 1 (웨이브 1~2)`**입니다. 아래 항목은 **아트·스토리 DB는 완료되었고, 게임플레이 코드 연결만 남아 있는 상태**입니다.

1. **보스 AI & 연습장 보스 스폰 (`js/sim_core.js`, `js/data_stage1.js`, `js/ui.js`):**
   - 5대 보스(`silas`, `rohan`, `markus`, `darius`, `corbin`) 스프라이트 37장과 `data_anim.js` 프레임 매핑은 준비되었으나, `sim_core.js`의 `updateEnemies()`에는 현재 잡졸 4종(`scout`/`crossbow`/`trapper`/`shield`) AI만 구현되어 있음.
   - **최우선 추천 다음 작업:** 연습장 상단에 `[보스 소환: 실라스/로한/마르쿠스/다리우스/코르빈]` 테스트 버튼을 추가하고, 각 보스별 전용 패턴(`atkVariant` 0~3, 2페이즈 전환, 보스 HP바) 구현.
2. **Stage 1 ZONE 2~4 & Stage 2~4 스테이지 전개 (`js/data_stage1.js` → `js/data_stages.js`, `js/sim_core.js`):**
   - ZONE 2 세르반 약재 마차 보호(흉터 기믹 + 베른), ZONE 3 배수로 매복 & 가렌 보급소, ZONE 4 갈림길 선택(A 실라스 / B 로한) 및 Stage 2~4·파생 ①~③ 웨이브/배경/기믹 연결.
   - 배경 이미지(`assets/bg/`)는 현재 `arben.webp` 1장뿐이므로 Stage 2(철등 산맥)·Stage 3(벨문 숲)·Stage 4(남부 항구/왕도 의회) 배경 추가 필요.
3. **시뮬레이터 세이브 JSON 임포트 UI (`ardel_v100_saves_codex.json`):**
   - `STORY_DB.codexHooks` 스키마만 등록되어 있으며, 실제 파일 로드 UI는 미구현.

---

## 3. GitHub 업로드 & Pages 테스트 가이드

현재 프로젝트 폴더(`C:\Users\250KP\.gemini\antigravity\scratch\kael-scale-engine`)는 `.gitignore`를 포함해 **총 6.61 MB (197개 파일)**로 정리되었고, 아직 `git init` 전 상태입니다.

### 3-1. GitHub 최초 푸시 명령어 (PowerShell)
```powershell
Set-Location 'C:\Users\250KP\.gemini\antigravity\scratch\kael-scale-engine'
git init
git branch -M main
git add .
git status   # tools/kael_3d_ref, mixamo_fbx, *.fbx 등 대용량 파일이 없는지 최종 확인!
git commit -m "feat: 2D painterly full sprites (94f), 14-char dark portraits (15), Stage 1-4 story bible, offline Pretendard fonts"
git remote add origin https://github.com/<본인ID>/<레포이름>.git
git push -u origin main
```
- 푸시 후 GitHub 레포 → **Settings → Pages → Build and deployment: Deploy from a branch (`main` / `/ (root)`)** 선택 → 1~2분 후 `https://<본인ID>.github.io/<레포이름>/`에서 PC·모바일 동시 테스트 가능.

### 3-2. GitHub Pages 배포 후 실전 테스트 체크리스트
- [ ] **콘솔 404 / JS 오류 0건:** F12 개발자 도구 → Network/Console에서 `.webp`, `.woff2`, `.wav`, `.js` 404 없음 확인
- [ ] **오프라인 폰트 적용 확인:** HUD 스킬 쿨타임·하단 11.5px 라벨·버튼이 `Pretendard`로, 프롤로그/대화창이 `고운바탕`으로 출력되는지 확인
- [ ] **다크 배경 초상화 15종 확인:** 프롤로그·Stage 1 도입 대화(`kael_cutin`·`bran`·`garen`·`servan` 등) 및 HUD 초상화가 흰 사각 박스 없이 어두운 회화풍으로 선명하게 출력되는지 확인
- [ ] **전투 조작·콤보 확인 (연습장):** `X` 한손 4연타(균열 축적) → `D` 양손 파생 기폭, `S/Q/W/E` 4스킬 + 스킬트리 10종 교체, `Space` 저스트 패링, `R` 각성 2종 전환, 검끝 베지어 궤적 확인
- [ ] **일반 몹 4종 회화풍 & 방향 확인:** 연습장 4종(`scout`/`crossbow`/`trapper`/`shield`)이 전부 새 회화풍으로 표시되고 좌우 반전·공격(`01`) 모션이 정상인지 확인
- [ ] **모바일 / 핸드헬드 테스트:** 화면비 토글(`1:1`~`21:9`), 터치 패드 ON/OFF, 게임패드 연결, 컷신 `Esc`/`Start` 0.5초 홀드 스킵 확인
- [ ] **기존 세이브 키 충돌 없음:** `localStorage` 키(`kael_build_v055`, `kael_keybind_v050`, `kael_view_v045`, `ardel_v09_swapab`, `ardel_v03_vib`) 정상 저장/복원 확인

---

## 4. 원본 아카이브 & 로컬 작업 폴더 위치 (절대 수정 금지 원본)
- **카엘 원본 백업 (읽기 전용):** `C:\Users\250KP\Downloads\kael-scale-v0.6.0-original`
- **아르델 연대기 공식 번들 (읽기 전용):** `C:\Users\250KP\Downloads\ardel_v1.0.7_preserved_bundle\ardel-v1.0.7-preserved-bundle\04_실행파일_및_통합패키지_v1.0.7\ardel_chronicle_v1.0.7_all_in_one.zip`
- **바탕화면 확정 2D 원본 PNG 보관소:**
  - 카엘 전투 PNG: `C:\Users\250KP\Desktop\달려라카엘\한손\` (`atk1h_01~05`, `atk2h_01~06`, `hurt_01~02`)
  - 5대 보스 원본 PNG + 공식 시트 + 뮤즈 M1~M4 ZIP: `C:\Users\250KP\Desktop\달려라카엘\보스_초상화_레퍼런스\`
  - 초상화 14인 고해상도 원본 (3인 개별 PNG + 11인 `kael_scale_portraits_11.zip`): `C:\Users\250KP\Desktop\달려라카엘\보스 작업물\`
