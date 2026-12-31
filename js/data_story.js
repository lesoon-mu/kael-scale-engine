/* =========================================================================
 * KAEL.DATA_STORY — Integrated Ardel Chronicle Scenario Bible (Stage 1~4,
 * 3 Derived Finale Routes, 5 Full Canonical Endings, 10-Year Aftermath &
 * Simulator Save Codex Hooks)
 * Zero Casual Emojis | Grounded Dark-Fantasy Narrative Tone
 * ========================================================================= */
(function (root) {
  'use strict';
  const KAEL = (root.KAEL = root.KAEL || {});

  // 18-Character Roster (14 Portrait-Backed + 4 Elite/NPC Reuse Mappings)
  const CHARACTERS = {
    kael:    { name: '카엘 델',         role: '회색 용병 대장',           portrait: 'kael',   kind: 'player' },
    bran:    { name: '브란 오스',       role: '중앙 왕국 복구파 의원',     portrait: 'bran',   kind: 'ally' },
    servan:  { name: '세르반 울',       role: '아르벤 야간 약재상',       portrait: 'servan', kind: 'ally' },
    garen:   { name: '가렌 브렉',       role: '사막 상단 3번우물 지도자', portrait: 'garen',  kind: 'neutral' },
    silas:   { name: '실라스 밀',       role: '사냥꾼 길드 대장',         portrait: 'silas',  kind: 'boss', spriteKey: 'silas' },
    rohan:   { name: '로한 오르',       role: '중앙 왕국 은폐파 수장',     portrait: 'rohan',  kind: 'boss', spriteKey: 'rohan' },
    dorhan:  { name: '도르한 조르',     role: '철등 산맥 광산 장인',       portrait: 'dorhan', kind: 'ally' },
    markus:  { name: '마르쿠스 라르',   role: '철등 산맥 강경파 감독관',   portrait: 'markus', kind: 'boss', spriteKey: 'markus' },
    isolde:  { name: '이졸데 녹스',     role: '벨문 숲 약재·독성 전문가', portrait: 'isolde', kind: 'ally' },
    mira:    { name: '미라 켈',         role: '벨문 숲 정찰·민병대원',     portrait: 'mira',   kind: 'ally' },
    darius:  { name: '다리우스 파르',   role: '지하문 독성 공작원',       portrait: 'darius', kind: 'boss', spriteKey: 'darius' },
    elio:    { name: '엘리오',          role: '마법진 잔열 연구자',       portrait: 'elio',   kind: 'ally' },
    corbin:  { name: '코르빈 넬',       role: '남부 항구 봉쇄 함대장',     portrait: 'corbin', kind: 'boss', spriteKey: 'corbin' },
    theo:    { name: '테오 아스',       role: '사막·상단 거상',           portrait: 'theo',   kind: 'neutral' },
    // 1-Person Production Reuse Mappings (Zero New Art Overhead)
    vern:    { name: '베른',            role: '단속대 포획조 부대장',     portrait: null,     kind: 'miniboss', baseEnemy: 'trapper' },
    valen:   { name: '심문대장 발렌',   role: '중앙 왕국 심문대장',       portrait: null,     kind: 'miniboss', baseEnemy: 'shield' },
    grave:   { name: '암살대장 그레이브', role: '은폐파 암살대장',        portrait: null,     kind: 'miniboss', baseEnemy: 'scout' },
    heine:   { name: '우편 길드장 헤인', role: '야간 우편 마차 길드장',   portrait: null,     kind: 'npc' }
  };

  const STORY_DB = {
    prologue: {
      kicker: 'PROLOGUE · ARDEL CHRONICLE 1,000-RUN CANON',
      title: '젖은 석판 위의 계약',
      sub: '아르델 대륙력 — 구십칠 년 전의 봉인이 풀린 밤',
      theme: 'default',
      badges: ['일곱 깃발의 대륙', '97년 전 봉인 기록 유출', '회색 용병 카엘 델'],
      paragraphs: [
        '아르델 대륙의 평화는 대개, 아무도 들추지 않기로 합의한 거짓말 위에 세워진다.',
        '귀족들이 제 편의를 위해 돌린 순간이동 마법진은 해마다 지맥에 뜨거운 열기를 쌓아 올렸고, 철등 산맥의 광산은 더 많은 철을 캐기 위해 정화조를 줄였다. 사막의 우물엔 통행세가 붙었으며, 남쪽 바다는 검문선으로 막혔다. 일곱 깃발 아래서 곪아 가던 것들은 다만 터질 구실 하나만을 기다리고 있었다.',
        '그리고 비가 그치지 않던 어느 가을밤—구십칠 년 전, 중앙 왕국이 깊숙이 묻어 둔 봉인 기록 한 권이 세상 밖으로 새어 나왔다.'
      ],
      quote: {
        portrait: 'kael',
        speaker: '카엘 델 · 회색 용병 대장',
        text: '「신념으론 애들 겨울 땔감을 못 사지… 하지만 누굴 지키느냐는 계약서에 적힌 대로다.」'
      }
    },

    stage1_intro: {
      scene: '아르벤 뒷골목 객잔 2층 · 찬 가을비 내리는 밤',
      lines: [
        {
          speaker: '브란 오스', role: '중앙 왕국 복구파 의원', portrait: 'bran',
          dir: '(젖은 망토를 벗지도 않은 채, 탁자 위로 깨진 붉은 봉인 왁스 조각을 밀어 놓는다)',
          text: '구십칠 년 전의 일일세. 중앙 왕국과 귀족 의회가 마법진 열기 문제와 국경 봉인을 덮으며 책임을 전부 하류와 변방에 떠넘긴 날이지. 그 원본 기록의 사본 한 부가 오늘 저녁 시내로 흘러나왔네.'
        },
        {
          speaker: '카엘 델', role: '회색 용병 대장', portrait: 'kael',
          dir: '(팔짱을 낀 채 탁자 위의 낡은 가죽 은화 주머니만 내려다본다)',
          text: '……역사 공부는 주점 술안주로나 쓰시지, 브란 의원. 날 부른 건 책 읽어 달라고 부른 게 아닐 텐데.'
        },
        {
          speaker: '브란 오스', role: '중앙 왕국 복구파 의원', portrait: 'bran',
          dir: '(목소리를 낮추며 창밖 빗속 골목을 가리킨다)',
          text: '은폐파의 로한 오르가 이미 단속대를 풀었네. 거기다 사냥꾼 길드의 실라스 밀까지 냄새를 맡고 아르벤에 들어왔지. 오늘 밤 안에 사본을 쥔 야간 약재상 세르반 울이 시체로 발견되면… 왕국은 다시 백 년쯤 썩은 채로 덮일 걸세.'
        },
        {
          speaker: '카엘 델', role: '회색 용병 대장', portrait: 'kael',
          dir: '(은화 주머니를 집어 손바닥 위에서 무게를 잰다. 짤랑, 둔탁한 쇳소리)',
          text: '착수금이 꽤 무겁군. 브란, 당신도 알지. 난 복구파도, 은폐파도 아니야. 신념으론 먼저 간 전우들 집안에 보낼 겨울 땔감 값을 못 치르거든.'
        },
        {
          speaker: '브란 오스', role: '중앙 왕국 복구파 의원', portrait: 'bran',
          dir: '(씁쓸하게 웃으며 고개를 끄덕인다)',
          text: '알고 있네. 자네 저울은 늘 은화 쪽에 걸려 있지. 그래도 내가 다른 용병 대신 자네를 부른 건, 자네가 의뢰를 받으면 끝내 등 뒤로 칼을 꽂진 않기 때문이야. 세르반을 성 밖으로 빼내면 잔금은 두 배로 치러 주겠네.'
        },
        {
          speaker: '카엘 델', role: '회색 용병 대장', portrait: 'kael',
          dir: '(주머니를 품에 넣고 자리에서 일어난다. 등 뒤의 대검 가죽끈을 단단히 조여 맨다)',
          text: '두 배라. 비 오는 날 야근 치고는 나쁘지 않군. ……단, 로한 오르 놈이 내 앞을 막아서면 베어도 되나? 좋아, 빗속 길부터 열지.'
        }
      ]
    },

    banters: {
      z1_w1_clear: {
        speaker: '카엘 델', portrait: 'kael', accent: '#9df5e2',
        text: '박하랑 진정초 냄새가 빗물에 진동하군. 세르반이 급히 짐을 버리고 뛴 흔적이야… 서둘러야겠어.'
      },
      z1_w2_clear: {
        speaker: '카엘 델', portrait: 'kael', accent: '#e6c278',
        text: '객잔 골목 봉쇄선은 뚫었다. 저 앞 시장 광장 쪽에서 횃불과 고함이 들리는군… 세르반의 약재 마차가 위험해.'
      }
    },

    // --- Stage 1~4 Canonical Campaign Scenario Data ---
    stages: {
      1: {
        id: 'stage1',
        title: 'Stage 1 · 아르벤의 밤',
        subtitle: '젖은 석판 위의 계약',
        palette: 'arben',
        scarGimmick: {
          name: '세르반 약재 마차 보호',
          desc: 'ZONE 2 시장 광장에서 단속대 포획조 부대장 베른(도끼수 정예)의 방화로부터 약재 마차를 사수. 파괴 시 대륙 흉터 +1.'
        },
        routes: {
          A: {
            label: '루트 A · 개혁 (+20)',
            title: '대성당 앞 광장 — 세르반 울 구출',
            alignment: 20, silver: 0, boss: 'silas'
          },
          B: {
            label: '루트 B · 실리 (-20 · 은화 +45)',
            title: '동쪽 성문 검문소 — 선금 수령 후 정면 돌파',
            alignment: -20, silver: 45, boss: 'rohan'
          }
        }
      },

      2: {
        id: 'stage2',
        title: 'Stage 2 · 철등 산맥 겨울 우회로',
        subtitle: '멈춘 정화조',
        palette: 'iron',
        scarGimmick: {
          name: '정화 밸브 3기 사수 및 개방',
          desc: '마르쿠스 라르의 폭파조가 밸브를 파괴하면 광산 폐수가 하류로 유출되어 대륙 흉터 +1.'
        },
        intro: {
          scene: '철등 산맥 겨울 우회로 입구 · 눈보라와 붉은 용광로 연기',
          lines: [
            {
              speaker: '도르한 조르', role: '철등 산맥 광산 장인', portrait: 'dorhan',
              dir: '(기름때 묻은 망치를 어깨에 걸친 채 얼어붙은 배수구를 가리킨다)',
              text: '용병 대장, 아르벤에서 올라왔다 했나. 저 아래 강물 색깔 좀 보게. 마르쿠스 놈이 중앙 왕국 납품량을 맞추겠다고 정화조 수문을 아예 용접해 버렸어. 오늘 밤 안으로 3번 밸브를 못 열면 봄 해빙기에 하류 마을이 통째로 썩어 문드러질 걸세.'
            },
            {
              speaker: '카엘 델', role: '회색 용병 대장', portrait: 'kael',
              dir: '(얼어붙은 대검 손잡이에 가죽끈을 다시 감는다)',
              text: '정화조 수리공이 아니라 용병을 부르셨지, 장인. 철등산 광산 조합에서 잔금 보증서는 써 주나?'
            },
            {
              speaker: '도르한 조르', role: '철등 산맥 광산 장인', portrait: 'dorhan',
              dir: '(품에서 묵직한 은괴 주머니와 숫돌을 던져 준다)',
              text: '조합 도장 찍힌 어음은 휴지 조각이나 다름없어. 현물 은화랑 철등산 특제 숫돌로 치르지. 대신 밸브 하나라도 날아가면 잔금은 반토막이야. 계산 떨어지나?'
            },
            {
              speaker: '카엘 델', role: '회색 용병 대장', portrait: 'kael',
              dir: '(은화 무게를 가늠하고 앞장선다)',
              text: '계산이 딱 맞군. 폭약 든 놈들부터 베면 되지?'
            }
          ]
        },
        routes: {
          A: {
            label: '루트 A · 개혁 (+20)',
            title: '정화조 심층 수복 — 도르한 호위 및 3번 밸브 개방',
            alignment: 20, silver: 0, scarRisk: 0, boss: 'markus'
          },
          B: {
            label: '루트 B · 실리 (-20 · 은화 +50)',
            title: '용광로 밀수 갱도 돌파 — 밀수 화물 통행세 징수 후 마르쿠스 본진 직행',
            alignment: -20, silver: 50, scarRisk: 1, boss: 'markus'
          }
        },
        bossDialogues: {
          markus_start: {
            scene: '철등 산맥 제련소 심층 · 마르쿠스 라르 대치',
            lines: [
              {
                speaker: '마르쿠스 라르', role: '철등 산맥 강경파 감독관', portrait: 'markus',
                dir: '(육중한 증기 해머를 철판 바닥에 내리찍는다)',
                text: '도르한 영감이 또 어디서 들개를 주워 왔군! 철이 모자라면 국경이 뚫린다. 하류 촌놈들 물 좀 탁해지는 게 왕국 무기창고 비는 것보다 중요하단 말이냐!'
              },
              {
                speaker: '카엘 델', role: '회색 용병 대장', portrait: 'kael',
                dir: '(대검 칼끝을 증기 밸브 쪽으로 겨눈다)',
                text: '무기창고 사정은 모른다. 내가 아는 건 저 밸브를 지켜야 내 잔금이 온전히 들어온다는 것뿐이야.'
              }
            ]
          },
          markus_phase2: {
            speaker: '마르쿠스 라르', portrait: 'markus', accent: '#f59e42',
            title: '2페이즈 · 용광로 과열',
            text: '돈 몇 푼에 산맥을 망치려 드는 놈에게 자비는 없다! 증기압 최대 개방—배관째로 녹여 주마!'
          },
          markus_clear: {
            scene: '철등 산맥 정화조 제어실 · 전투 종료',
            lines: [
              {
                speaker: '도르한 조르', role: '철등 산맥 광산 장인', portrait: 'dorhan',
                dir: '(그을린 철제 장부철을 카엘에게 내민다)',
                text: '해냈군, 카엘! ……그런데 마르쿠스 사무실에서 나온 문서 좀 보게. 이 철강과 폐수 묵인 명령, 남쪽 마르 지하문하고 벨문 숲 방화조 예산이랑 같은 장부에서 나왔어.'
              }
            ]
          }
        }
      },

      3: {
        id: 'stage3',
        title: 'Stage 3 · 마르 지하문 & 벨문 숲',
        subtitle: '피와 독',
        palette: 'forest',
        scarGimmick: {
          name: '벨문 숲 방화조 저지',
          desc: '3구역에 불을 지르려는 화염병 투척병을 제한 시간 내 제압하지 못하면 숲 약재 군락이 소실되어 대륙 흉터 +1.'
        },
        intro: {
          scene: '마르 지하문 경계초소 · 독안개 깔린 밤의 벨문 숲',
          lines: [
            {
              speaker: '이졸데 녹스', role: '벨문 숲 약재·독성 전문가', portrait: 'isolde',
              dir: '(보랏빛 손가락 끝으로 독이 묻은 화살촉을 들어 올린다)',
              text: '아르벤에서 세르반을 도운 용병이 당신이군요. ……생각보다 피 냄새가 짙네요. 다리우스 파르가 지하문 수로에 마비 독을 풀었고, 숲 외곽엔 실라스 밀의 사냥꾼들이 기름통을 끌고 들어왔습니다.'
            },
            {
              speaker: '미라 켈', role: '벨문 숲 정찰·민병대원', portrait: 'mira',
              dir: '(활시위를 점검하며 다급하게 끼어든다)',
              text: '이졸데 님, 동쪽 수목선에서 벌써 연기가 올라와요! 저쪽 약초 군락이 타면 올겨울 역병 약을 만들 재료가 다 사라집니다!'
            },
            {
              speaker: '카엘 델', role: '회색 용병 대장', portrait: 'kael',
              dir: '(허리춤의 정제 연고 병을 톡 두드린다)',
              text: '당신 연고 덕분에 아르벤에서 두 번은 덜 죽었지. 빚 갚는 셈 치고 앞길은 열어 주마. ……그보다, 지하문 안쪽에 갇혀 있다는 젊은 마법학자 이름은 엘리오라 했나?'
            },
            {
              speaker: '이졸데 녹스', role: '벨문 숲 약재·독성 전문가', portrait: 'isolde',
              dir: '(굳은 표정으로 지하문 철격자를 응시한다)',
              text: '귀족 마법진의 열기를 측정한 원본 장부를 쥐고 있습니다. 로한 오르가 숲을 태우려는 진짜 이유는 약재상이 아니라 그 아이의 입을 막기 위해서예요.'
            }
          ]
        },
        routes: {
          A: {
            label: '루트 A · 개혁 (+20)',
            title: '벨문 숲 방화 저지 & 엘리오 구출 — 미라 합류 · 실라스 2차전',
            alignment: 20, silver: 0, scarRisk: 0, boss: 'darius_silas'
          },
          B: {
            label: '루트 B · 실리 (-20 · 은화 +55)',
            title: '마르 지하문 독액 밀거래 장부 탈취 — 비자금 확보 · 숲 흉터 리스크 증가',
            alignment: -20, silver: 55, scarRisk: 1, boss: 'darius_silas'
          }
        },
        bossDialogues: {
          duo_start: {
            scene: '마르 지하문 배수광장 · 다리우스 파르 & 실라스 밀 협공',
            lines: [
              {
                speaker: '다리우스 파르', role: '지하문 독성 공작원', portrait: 'darius',
                dir: '(독안개 배수 밸브를 열며 비웃는다)',
                text: '숲이 타면 독안개가 바람을 타고 왕도까지 번지겠지. 이졸데, 네 연고 따위로 막아 보려무나.'
              },
              {
                speaker: '실라스 밀', role: '사냥꾼 길드 대장', portrait: 'silas',
                dir: '(나무 위에서 착지하며 연발 석궁을 겨눈다)',
                text: '아르벤에서 한 뼘 늦었던 빚을 여기서 갚아 주지, 카엘 델. 이번엔 도망칠 지붕도, 지켜 줄 의원 나으리도 없다!'
              },
              {
                speaker: '카엘 델', role: '회색 용병 대장', portrait: 'kael',
                dir: '(대검을 비스듬히 세우며)',
                text: '둘이서 덤비면 수당을 두 배로 쳐야겠군. 이졸데, 해독제만 제때 던져. 놈들 시위는 내가 끊는다!'
              }
            ]
          },
          duo_clear: {
            scene: '벨문 숲 남쪽 오솔길 · 엘리오 구출',
            lines: [
              {
                speaker: '엘리오', role: '마법진 잔열 연구자', portrait: 'elio',
                dir: '(그을린 가죽 노트를 품에 꼭 안고 숨을 고른다)',
                text: '고마워요, 카엘 씨…! 이 계산서를 보면 알아요. 중앙 왕국 귀족 마법진의 열기가 한계점을 넘었어요. 남부 항구 검문선을 뚫고 왕도 의회로 가져가지 않으면, 다음 계절엔 대륙 지맥 자체가 뒤집힐 거예요.'
              }
            ]
          }
        }
      },

      4: {
        id: 'stage4',
        title: 'Stage 4 · 남부 항구 & 중앙 왕국',
        subtitle: '뒤집힌 저울',
        palette: 'arben',
        corbin_intro: {
          scene: '폭풍우 치는 남부 항구 부두 봉쇄선 · 코르빈 넬 대치',
          lines: [
            {
              speaker: '코르빈 넬', role: '남부 항구 봉쇄 함대장', portrait: 'corbin',
              dir: '(제복 깃을 여미며 부두 철문을 막아선다)',
              text: '아르벤의 늙은 용병이 항구까지 기어올 줄이야. 로한 경의 봉쇄령이 내려졌다. 배 한 척, 종이 한 장도 이 부두를 빠져나갈 수 없다.'
            },
            {
              speaker: '카엘 델', role: '회색 용병 대장', portrait: 'kael',
              dir: '(빗속에서 대검을 내려 쥐며 코르빈을 노려본다)',
              text: '제독 양반, 바다를 막으면 사막 우물 값도 뛰고 항구 인부들 밥줄도 끊기지. 당신 부하들도 굶겨 가며 은폐파 심부름할 생각인가?'
            },
            {
              speaker: '코르빈 넬', role: '남부 항구 봉쇄 함대장', portrait: 'corbin',
              dir: '(허리춤의 해군 곡도 사브르를 뽑아 든다)',
              text: '명령에 토를 다는 순간 해군은 해적이 된다. 지나가고 싶다면 네 대검으로 봉쇄선을 찢어 보여라!'
            }
          ]
        },
        theo_offer: {
          scene: '남부 항구 보세 창고 · 테오 아스 최종 분기',
          lines: [
            {
              speaker: '테오 아스', role: '사막·상단 거상', portrait: 'theo',
              dir: '(금화가 가득 담긴 철제 상자를 손끝으로 툭 건드리며 미소 짓는다)',
              text: '오랜만이군, 카엘 대장. 브란 오스는 이미 의회에서 고립됐네. 엘리오의 장부와 97년 전 사본을 내게 넘기면, 코르빈 제독의 검문선을 당장 열어 주지. 거기다 자네 유족들이 평생 먹고살 금화도 얹어 주마.'
            }
          ]
        },
        routes: {
          A: { label: '분기 A · 개혁 (+25)', title: '거래 거절 & 중앙 의회 강행 돌파', alignment: 25, silver: 0 },
          B: { label: '분기 B · 실리 (-25 · 은화 +80)', title: '조건부 매수 수락 & 야간 송금선 확보', alignment: -25, silver: 80 }
        }
      }
    },

    // --- 3 Derived Stage 4 Finale Routes (ZONE 1~3) ---
    derivedRoutes: {
      reform: {
        id: 'reform',
        code: 'DERIVED-1',
        tag: '개혁 연대',
        title: '새벽의 봉인서: 침묵의 호위선',
        entryRule: 'Stage 1~3 개혁 우세(저울 >= +15) + 누적 흉터 0~1',
        palette: 'arben',
        targetEndings: ['N-475', 'N-138'],
        zones: [
          {
            zone: 1, name: '왕도 의회 앞 대리석 계단 — 방패의 벽', width: 2200,
            miniboss: { id: 'valen', baseEnemy: 'shield', note: '장창 돌진 · 방진 소환 정예 변종' },
            banters: [
              { speaker: '브란 오스', portrait: 'bran', text: '저 계단 너머가 본회의장 문일세! 발렌의 심문대가 열쇠를 쥐고 있으니 정면에서 밀어붙여야 하네!' },
              { speaker: '심문대장 발렌', portrait: null, text: '브란 오스, 반역죄로 즉결 처형 명령이 떨어졌다! 창을 낮춰라, 용병 놈부터 꿰뚫어라!' },
              { speaker: '카엘 델', portrait: 'kael', text: '열쇠는 챙겼어. 세르반, 사본 젖지 않게 품에 잘 넣어. 문 연다.' }
            ]
          },
          {
            zone: 2, name: '마법진 외곽 회랑 — 30초의 냉각', width: 1800,
            gimmick: '중앙 엘리오 냉각 장치(내구도 100) 35초 사수. 파괴 시 흉터 +1. 15초 경과 시 도르한 밸브 경직 + 이졸데 정제 연고 투척.',
            banters: [
              { speaker: '엘리오', portrait: 'elio', text: '지맥 열기가 너무 뜨거워요! 장치에 불똥만 안 튀게 막아 주세요—지금 냉각수 주입합니다!' },
              { speaker: '도르한 조르', portrait: 'dorhan', text: '보조 밸브 잠갔다! 놈들 발이 묶였을 때 쓸어 버려, 카엘!' },
              { speaker: '이졸데 녹스', portrait: 'isolde', text: '열기가 가라앉았어요. 이제 의회 광장 본진엔 로한 오르 혼자뿐입니다.' }
            ]
          },
          {
            zone: 3, name: '중앙 의회 대광장 — 열린 문 앞의 결산', width: 1520,
            boss: { id: 'rohan', phase2Name: '백 년의 철권', phase2Note: 'HP 50% 이하 방패 해제 → 양손 대검 고속 연격 전환' },
            dialogue: {
              scene: '중앙 의회 대광장 · 로한 오르 최종 결전',
              lines: [
                { speaker: '로한 오르', role: '중앙 왕국 은폐파 수장', portrait: 'rohan', text: '브란의 혀와 엘리오의 계산서로 이 대륙이 굴러갈 것 같으냐? 내일 아침부터 귀족과 영주들이 칼을 빼 들 거다. 네가 연 문은 피바다로 통한다!' },
                { speaker: '카엘 델', role: '회색 용병 대장', portrait: 'kael', text: '피를 볼지 말지는 저 문 너머 사람들이 정할 일이지, 네가 골방에서 대신 덮어 둘 일이 아니야. ……계약 잔금 마감 시간이군. 끝내자, 로한.' }
              ]
            },
            clearDialogue: {
              scene: '중앙 의회 대광장 · 결전 종료',
              lines: [
                { speaker: '세르반 울', role: '아르벤 야간 약재상', portrait: 'servan', text: '구십칠 년의 침묵이 끝났습니다. ……카엘 대장, 당신의 이름을 기록에 남겨도 되겠습니까?' },
                { speaker: '카엘 델', role: '회색 용병 대장', portrait: 'kael', text: '이름은 빼. 세금 걷으러 올 놈들만 늘어나니까. 잔금만 약속한 계좌로 넣어 둬.' }
              ]
            }
          }
        ]
      },

      rift: {
        id: 'rift',
        code: 'DERIVED-2',
        tag: '균열 · 혼돈',
        title: '재와 독의 경계: 무너지는 둑',
        entryRule: 'Stage 1~3 흉터 1 이상 누적 + 개혁/실리 혼재',
        palette: 'forest',
        targetEndings: ['N-249'],
        zones: [
          {
            zone: 1, name: '불타는 왕도 외곽 빈민구 — 삼파전', width: 2400,
            boss: { id: 'darius', note: '계엄군·독성 공작조 혼전 중 다리우스 최후 발악' },
            banters: [
              { speaker: '이졸데 녹스', portrait: 'isolde', text: '바람 방향이 바뀌었어요! 다리우스가 계엄군 진영에도 독을 풀고 있어요—아군 적군 가리지 않고 태워 버릴 셈입니다!' },
              { speaker: '다리우스 파르', portrait: 'darius', text: '이미 흉터가 번진 도시에 약재가 무슨 소용이지? 이졸데, 네가 구하려는 놈들이 제일 먼저 독을 마시게 해 주마!' },
              { speaker: '카엘 델', portrait: 'kael', text: '입이 너무 길어. 이졸데, 해독제 남은 거 피난민 쪽에 먼저 돌려. 난 부두로 간다.' }
            ]
          },
          {
            zone: 2, name: '남부 부두 진입 다리 — 사냥꾼의 마침표', width: 1750,
            boss: { id: 'silas', phase2Name: '잿빛 밤의 사냥', phase2Note: '1P 석궁 5연사·포획 그물 → 2P 쌍단검 연막 3연속 잔상 기습' },
            dialogue: {
              scene: '남부 부두 진입 다리 · 실라스 밀 최종 1:1',
              lines: [
                { speaker: '코르빈 넬', role: '남부 항구 봉쇄 함대장', portrait: 'corbin', text: '카엘 델! 로한 경의 계엄령엔 민간인 학살까지 포함돼 있지 않았다. 배는 내가 띄울 테니, 다리 위 사냥꾼 놈만 막아 다오!' },
                { speaker: '실라스 밀', role: '사냥꾼 길드 대장', portrait: 'silas', text: '해군 제독까지 반역을 저지르다니, 아르델도 끝장이군. 카엘, 네가 지키려던 균형은 이미 깨졌어. 이 다리에서 둘 중 하나는 물에 빠질 차례다.' },
                { speaker: '카엘 델', role: '회색 용병 대장', portrait: 'kael', text: '균형은 깨졌어도 배는 아직 안 떠났지. 밧줄 풀릴 때까지 네 놈 발목만 묶어 두면 내 할 일은 끝이다.' }
              ]
            },
            clearDialogue: {
              scene: '남부 부두 · 마지막 피난선 출항',
              lines: [
                { speaker: '미라 켈', role: '벨문 숲 정찰·민병대원', portrait: 'mira', text: '카엘 씨! 마지막 배가 뜹니다—어서 타세요!' },
                { speaker: '카엘 델', role: '회색 용병 대장', portrait: 'kael', text: '먼저 떠나. 로한 놈한테 아직 못 받은 빚이 하나 남았거든.' }
              ]
            }
          },
          {
            zone: 3, name: '폐허가 된 의회 광장 — 균열 위의 공존', width: 1520,
            boss: { id: 'rohan', phase2Name: '반파 광폭 · 백 년의 철권', phase2Note: '방패 반파 상태, 시작부터 2페이즈 양손 대검 고속 압박' },
            dialogue: {
              scene: '폐허가 된 의회 광장 · 로한 오르 최후 결전',
              lines: [
                { speaker: '로한 오르', role: '중앙 왕국 은폐파 수장', portrait: 'rohan', text: '보았느냐, 카엘 델! 약재는 탔고 숲은 그을렸으며 바다는 갈라졌다! 내가 경고한 파국이 바로 눈앞에 왔는데도 아직 내 목을 베려 하느냐!' },
                { speaker: '카엘 델', role: '회색 용병 대장', portrait: 'kael', text: '파국은 네가 덮어 둔 97년짜리 빚이 한꺼번에 청구된 거지. ……그래, 깔끔한 승리는 물 건너갔군. 하지만 네 철권 아래서 다 같이 썩는 것보단, 깨진 돌 위에서라도 다시 쌓는 편이 낫다.' }
              ]
            }
          }
        ]
      },

      silver: {
        id: 'silver',
        code: 'DERIVED-3',
        tag: '실리 · 은화',
        title: '철권 위의 계약자: 마지막 송금',
        entryRule: 'Stage 1~4 실리/은화 우세 + 테오 거래 응낙 또는 고은화 보유',
        palette: 'iron',
        targetEndings: ['N-257', 'N-280'],
        zones: [
          {
            zone: 1, name: '항구 뒷골목 보세 창고 — 입막음 청부', width: 2100,
            miniboss: { id: 'grave', baseEnemy: 'scout', note: '은폐파 암살대장 고속 배후 기습 정예 변종' },
            banters: [
              { speaker: '테오 아스', portrait: 'theo', text: '이런, 로한 경이 내 생각보다 성질이 급하군. 카엘 대장, 뒷문 열쇠는 던져 두었네. 나는 내 배로 먼저 빠지겠네!' },
              { speaker: '암살대장 그레이브', portrait: null, text: '은화 주머니가 무거우면 칼놀림이 무뎌지는 법이지. 봉인 기록을 본 눈을 여기 두고 가라.' },
              { speaker: '카엘 델', portrait: 'kael', text: '은화가 무거울수록 목숨줄은 더 단단히 쥐는 법이야. 가렌, 마차 시동 걸었나?' }
            ]
          },
          {
            zone: 2, name: '남부 성문 외곽 대로 — 야간 우편 마차 강행 돌파', width: 2500,
            gimmick: '우편 길드장 헤인 & 가렌의 마차(내구도 100) 스크롤 호위전. 바리케이드·화약통·방패 방진을 질주 강행 돌파와 파쇄 강공으로 돌파. 코르빈 추격대 협공. 마차 파괴 시 N-280 조건 탈락.',
            banters: [
              { speaker: '우편 길드장 헤인', portrait: null, text: '카엘 대장, 유족 송금 영수증이랑 은화 자루는 이중 철함에 봉인했소! 성문 밖 3리만 빠져나가면 내 책임이오!' },
              { speaker: '가렌 브렉', portrait: 'garen', text: '앞에 검문소 방패대요! 카엘 대장, 저 화약통을 강행 돌파로 그대로 밀어붙여서 길을 뚫어 주쇼!' },
              { speaker: '코르빈 넬', portrait: 'corbin', text: '밀수 마차 멈춰라! 테오 아스의 뇌물이 아무리 두둑해도 내 부두를 무단 돌파할 순 없다!' },
              { speaker: '카엘 델', portrait: 'kael', text: '제독 양반, 이번엔 공무 집행 방해료 대신 마차 수리비나 청구해. ……헤인 영감, 3리 다 왔다. 그대로 달려!' }
            ]
          },
          {
            zone: 3, name: '성문 밖 빗속 갈림길 — 이념 없는 검 vs 백 년의 철권', width: 1520,
            boss: { id: 'rohan', phase2Name: '백 년의 철권 (순수 1:1)', phase2Note: '잡졸 증원 없는 완전체 로한 단독전' },
            dialogue: {
              scene: '성문 밖 빗속 갈림길 · 로한 오르 단독 결전',
              lines: [
                { speaker: '로한 오르', role: '중앙 왕국 은폐파 수장', portrait: 'rohan', text: '대륙이 구질서의 철권 아래 깔리든, 하류가 굶어 죽든 상관없다는 건가? 고작 은화 몇 자루 때문에 네가 아르벤과 항구에서 내 부하 수십을 베었단 말이냐!' },
                { speaker: '카엘 델', role: '회색 용병 대장', portrait: 'kael', dir: '(품에서 젖지 않게 싼 유족 송금 영수증을 꺼내 보였다가 다시 넣는다)', text: '상관없어. 대륙을 구하는 건 브란 같은 의원 나으리들이나 할 걱정이지. 내 저울은 딱 여기 적힌 이름들 겨울 땔감 값까지만 잰다.' }
              ]
            },
            phase2Banter: {
              speaker: '로한 오르', portrait: 'rohan', accent: '#f0c36d',
              text: '……천박하고도 무서운 놈이군. 신념이 없으니 꺾을 약점도 없단 말인가! 좋다, 그렇다면 철권으로 네 그 하찮은 저울째로 짓이겨 주마!'
            },
            clearBanter: {
              speaker: '카엘 델', portrait: 'kael', accent: '#e6c278',
              text: '철권이든 개혁이든 살아남은 놈이 다음 판을 짜는 법이지. ……이번 계약, 정산 끝.'
            }
          }
        ]
      }
    },

    // --- 5 Full Canonical Endings (2-Axis: Scale x Scar + Silver Settlement) ---
    endings: {
      'N-475': {
        code: 'N-475',
        label: '이상향 진엔딩 · 침묵의 수호자',
        kicker: 'CANONICAL ENDING · 회차 N-475 (5/0/2 · 흉터 0)',
        title: '침묵의 수호자',
        sub: '이상향 진엔딩 — 대개혁의 여명과 흉터 없는 십 년',
        theme: 'reform',
        badges: ['대개혁의 여명', '흉터 없는 10년', '침묵의 수호자'],
        closingScene: {
          scene: '비 갠 중앙 의회 돌계단 · 새벽녘',
          lines: [
            { speaker: '브란 오스', role: '중앙 왕국 복구파 의원', portrait: 'bran', text: '의원 절반이 서명했네. 97년 전 봉인 기록은 오늘 아침 왕도 전역에 공포될 걸세. 엘리오의 냉각 장치도 버텨 줬고… 자네가 아니었으면 시작도 못 했을 일이야.' },
            { speaker: '이졸데 녹스', role: '벨문 숲 약재·독성 전문가', portrait: 'isolde', text: '아르벤 약재망도, 철등 산맥 강물도, 벨문 숲도 온전합니다. 대륙 전체가 당신에게 빚을 졌어요, 카엘.' },
            { speaker: '카엘 델', role: '회색 용병 대장', portrait: 'kael', text: '빚은 브란 의원이 잔금으로 다 갚았어. 난 새 시대에 어울리는 위인이 아니야. ……엘리오, 그 계산서 잃어버리지 마라. 다음엔 내가 못 꺼내 준다.' },
            { speaker: '엘리오', role: '마법진 잔열 연구자', portrait: 'elio', text: '절대 안 잃어버려요! 카엘 씨… 꼭 다시 만날 수 있죠?' },
            { speaker: '카엘 델', role: '회색 용병 대장', portrait: 'kael', text: '날 다시 부를 일이 없어야 좋은 세상이지. 잘 지내라.' }
          ]
        },
        paragraphs: [
          '구십칠 년 동안 왕국의 심장부를 썩혀 오던 봉인은 끝내 새벽빛 아래 열렸다. 귀족 의회는 수차례 뒤집히는 격변을 겪었으나, 아르벤의 약재망과 철등 산맥의 강물, 벨문 숲의 수목이 온전히 보전된 덕분에 대륙엔 치명적인 재해의 흉터가 남지 않았다.',
          '브란 오스와 도르한 조르가 광산과 의회의 새 규약을 세우는 사이, 이졸데 녹스와 엘리오의 이름은 대륙 전역의 진료소와 학당으로 퍼져 나갔다. 사가들은 그 십 년을 「대개혁의 여명」, 그리고 「흉터 없는 10년」이라 기록했다.',
          '다만 의회 의사록 어느 귀퉁이에도, 비 오는 날마다 가장 먼저 방패의 벽을 깨뜨렸던 회색 용병의 이름은 적히지 않았다. 그저 하류 진료소와 북부 유족 마을에만, 매해 겨울이면 보낸 이 없는 땔감과 은화 자루가 묵묵히 도착했을 뿐이다.'
        ],
        quote: {
          portrait: 'kael',
          speaker: '카엘 델 · 회색 용병 대장',
          text: '「은화는 조금 덜 쥐었지만… 뭐, 무사히 겨울을 넘겼으면 그걸로 충분하지. 내 이름은 연대기에서 빠져도 상관없다. 다음 전선으로 갈 시간이군.」'
        },
        keyVisual: '동이 트는 왕도 의회 돌계단을 등지고 젖은 성문을 걸어 나가는 카엘의 뒷모습. 멀리 계단 위 브란·이졸데·엘리오의 작은 실루엣.',
        aftermath: {
          bran: '신의회 개혁 의장 취임',
          rohan: '실각 후 자진 투옥',
          servan: '아르벤 시립 약국장',
          dorhan: '철등 산맥 정화 감독관',
          isolde_elio: '왕립 학당·진료소 설립',
          silas: '사냥꾼 길드 해산·도주',
          corbin: '남부 자유항 초대 사령관',
          garen_theo: '우물 통행세 폐지 (가렌 승)'
        }
      },

      'N-138': {
        code: 'N-138',
        label: '시그니처 정사 · 은화를 택한 구원자',
        kicker: 'CANONICAL ENDING · 회차 N-138 (5/1/1 · 흉터 0)',
        title: '은화를 택한 구원자',
        sub: '시그니처 정사 — 계약의 눈금으로 지켜 낸 대개혁의 여명',
        theme: 'default',
        badges: ['대개혁의 여명', '흉터 없는 10년', '은화를 택한 검'],
        closingScene: {
          scene: '왕도 성문 밖 야간 우편 마차 앞 · 빗속 새벽',
          lines: [
            { speaker: '가렌 브렉', role: '사막 상단 3번우물 지도자', portrait: 'garen', text: '허, 결국 브란 의원 잔금에 도르한 장인 숫돌 값, 세르반 보너스까지 한 푼도 안 빼놓고 다 챙겼소? 거기다 대륙에 흉터 하나 안 남겼다니—사람들이 자넬 성자라고 부르면 어쩌려고 그러쇼.' },
            { speaker: '카엘 델', role: '회색 용병 대장', portrait: 'kael', text: '성자는 개뿔. 약재 마차가 타면 세르반이 잔금을 못 치를 테고, 정화조 밸브가 터지면 도르한이 계약금을 반토막 낸다고 했거든. 계약서 조항대로 움직였을 뿐이야.' },
            { speaker: '도르한 조르', role: '철등 산맥 광산 장인', portrait: 'dorhan', text: '말은 그렇게 해도, 돈 더 주겠다던 테오 아스 영감 상자는 발로 차 버렸다며? 자네 저울은 은화만 재는 줄 알았는데, 눈금이 꽤 까다롭구먼.' },
            { speaker: '카엘 델', role: '회색 용병 대장', portrait: 'kael', text: '썩은 돈은 쥐고 있으면 손이 베인다. ……술은 사양하지. 다음 의뢰처가 사막 쪽이라 아침 마차 타야 해.' }
          ]
        },
        paragraphs: [
          '구십칠 년의 봉인이 풀린 밤 이후, 아르델의 일곱 깃발은 거센 소용돌이를 겪었으나 끝내 무너지지 않았다. 아르벤과 철등 산맥, 벨문 숲의 공급망은 기적처럼 온전히 지켜졌고, 후대의 사가들은 그 시대를 「대개혁의 여명」이라 기록했다.',
          '개혁파가 다수를 차지한 새 의회는 마법진 열기 통제법과 우물 통행세 상한을 통과시켰으나, 구질서의 잔당과 밤의 사냥꾼들이 완전히 사라진 것은 아니었다. 대륙은 이상향이 아니라 치열한 흥정과 타협 위에서 겨우 균형을 잡았다.',
          '그리고 그 거대한 연대기의 이면에서, 가장 결정적인 밤마다 검을 뽑았던 사내는 영웅 칭호 대신 정확히 정산된 용병료와 유족 송금 영수증 몇 장만을 품에 넣고 왕도를 떠났다.'
        ],
        quote: {
          portrait: 'kael',
          speaker: '카엘 델 · 회색 용병 대장',
          text: '「흉터 없는 십 년이라… 거창하게도 붙였군. 난 그저 계약금 받은 만큼 일했고, 눈앞에서 불타는 걸 못 본 척하지 못했을 뿐인데. 뭐, 잔금도 두둑이 받았으니—이번 장사는 꽤 남는 장사였어.」'
        },
        keyVisual: '성문 밖 우편 마차 처마 아래, 빗속에서 밀랍 봉인된 송금 영수증을 확인하는 카엘의 측면. 뒤편 왕도 의회 첨탑에 환하게 불이 켜진 대비 구도.',
        aftermath: {
          bran: '타협파 연정 의장',
          rohan: '은폐파 해체 후 은둔',
          servan: '하류 약재 조합 대표',
          dorhan: '광산 조합장 복귀',
          isolde_elio: '변방 순회 연구·치료',
          silas: '변방 용병단 재편',
          corbin: '항구 검문 완화 집행',
          garen_theo: '상단 협정 체결 (공존)'
        }
      },

      'N-249': {
        code: 'N-249',
        label: '다크 판타지 정사 · 균열 위의 공존',
        kicker: 'CANONICAL ENDING · 회차 N-249 (4/0/3 · 흉터 누적)',
        title: '균열 위의 공존',
        sub: '다크 판타지 정사 — 뒤집힌 저울 위의 위태로운 생존',
        theme: 'dark',
        badges: ['침묵의 수호자', '균열 위의 공존', '파국의 연대기'],
        closingScene: {
          scene: '연기 서린 왕도 폐허 광장 · 잿빛 새벽',
          lines: [
            { speaker: '코르빈 넬', role: '남부 항구 봉쇄 함대장', portrait: 'corbin', text: '피난선 세 척은 무사히 남부 외항으로 빠져나갔다. 미라와 하류 주민들도 절반 이상은 태웠지. ……하지만 로한 경은 끝내 의회 계단에서 눈을 감았고, 왕도 동쪽 구역은 아직도 불타고 있군.' },
            { speaker: '이졸데 녹스', role: '벨문 숲 약재·독성 전문가', portrait: 'isolde', text: '약재도, 숲도, 강물도 상처가 깊어요. 올겨울을 넘기지 못할 마을이 여럿 나올 겁니다. 우리가 이긴 게 맞을까요, 카엘?' },
            { speaker: '카엘 델', role: '회색 용병 대장', portrait: 'kael', text: '이긴 놈은 아무도 없어. 로한도 졌고, 브란도 반쪽짜리 승리만 건졌지. 하지만 숨 쉬고 있는 놈들이 아직 이 땅에 남았어. 그거면 내일 아침에 다시 벽돌을 쌓을 구실은 된다.' },
            { speaker: '코르빈 넬', role: '남부 항구 봉쇄 함대장', portrait: 'corbin', text: '자네는 어디로 갈 건가? 이 혼란한 왕도에 남으면 은폐파 잔당들이 가만두지 않을 텐데.' },
            { speaker: '카엘 델', role: '회색 용병 대장', portrait: 'kael', text: '당분간은 이 근처에 머물지. 무너진 담장엔 원래 용병 일감이 제일 많이 떨어지는 법이니까.' }
          ]
        },
        paragraphs: [
          '은폐파의 철권은 꺾였으나 대가는 참혹했다. 불탄 약재 마차와 오염된 하류, 그을린 벨문 숲의 연기는 새벽이 밝아도 꺼지지 않았다. 개혁과 구질서가 4대 3으로 팽팽히 맞선 위태로운 균형—평화라 부르기엔 이미 너무 많은 흉터가 남았다.',
          '코르빈 넬은 군법회의 대신 남부 자치 항구 방위대를 꾸려 피난민을 받아들였고, 이졸데 녹스는 폐허가 된 시장 광장에 야전 진료소를 세웠다. 브란 오스는 피폐해진 의회에서 매일 밤 붕괴를 막기 위한 위태로운 협상을 이어 갔다.',
          '사가들은 그 십 년을 「균열 위의 공존」이자 「뒤집힌 저울의 시대」라 적었다. 누구도 온전히 구원받지 못한 대륙 한복판에서, 이가 나간 대검을 다시 갈아 든 회색 용병은 저울이 무너지지 않도록 그저 다음 전선으로 발을 옮겼다.'
        ],
        quote: {
          portrait: 'kael',
          speaker: '카엘 델 · 회색 용병 대장',
          text: '「겨우 붙들어 맨 위태로운 균형… 평화라 부르기엔 너무 많은 피와 재를 남겼군. 그래도 검을 꺾을 순 없다. 저울이 다시 기울 때까지 여기서 버틴다.」'
        },
        keyVisual: '잿빛 연기와 불씨가 흩날리는 반파된 광장 석판 위, 이가 나간 대검을 땅에 짚고 먼 새벽 하늘을 노려보는 카엘.',
        aftermath: {
          bran: '폐허 의회 임시 대표',
          rohan: '의회 계단에서 전사',
          servan: '야전 구호소 보급관',
          dorhan: '오염 하류 복구단',
          isolde_elio: '시장 광장 야전 진료소',
          silas: '부두 다리 결전서 중상·실종',
          corbin: '남부 자치 피난항 수비',
          garen_theo: '항구 보급 독점 경쟁'
        }
      },

      'N-257': {
        code: 'N-257',
        label: '암흑 생존 엔딩 · 철권 아래의 생존자',
        kicker: 'CANONICAL ENDING · 회차 N-257 (0/0/7 · 파국)',
        title: '철권 아래의 생존자',
        sub: '암흑 생존 엔딩 — 마른 우물의 시대와 살아남은 검',
        theme: 'dark',
        badges: ['구질서의 철권', '파국의 연대기', '은화를 택한 검'],
        closingScene: {
          scene: '빗소리 섞인 남부 항구 외곽 낡은 객잔 · 심야',
          lines: [
            { speaker: '가렌 브렉', role: '사막 상단 3번우물 지도자', portrait: 'garen', text: '결국 왕도 의회는 해산됐소. 로한 오르가 쓰러진 자리를 은폐파 강경 귀족들이 더 험악하게 메워 버렸지. 브란 의원은 행방불명이고, 사막 3번 우물 통행세는 어제부로 두 배가 뛰었소.' },
            { speaker: '카엘 델', role: '회색 용병 대장', portrait: 'kael', text: '테오 아스 놈이 또 한몫 잡았겠군. ……헤인 영감 쪽 연락은 왔나?' },
            { speaker: '가렌 브렉', role: '사막 상단 3번우물 지도자', portrait: 'garen', text: '북부 전우 유족들 집앞에 석탄이랑 밀가루, 은화 자루까지 전부 들어갔다더군. 이 난리통에 그 집들만은 올겨울 굶어 죽을 일 없을 거요. ……근데 카엘, 솔직히 후회는 안 되쇼?' },
            { speaker: '카엘 델', role: '회색 용병 대장', portrait: 'kael', dir: '(송금 영수증 쪽지를 촛불에 태우며)', text: '세상 걱정은 등 따습고 배부른 놈들이나 하는 사치지. 내가 살릴 수 있는 건 처음부터 딱 그 집들뿐이었어.' }
          ]
        },
        paragraphs: [
          '저울은 끝내 돌아오지 않았다. 약재망은 타 버렸고, 철등 산맥의 폐수와 마법진의 열기는 변방부터 서서히 대륙을 잠식했다. 혼란을 틈탄 구질서의 철권은 아르벤에서 사막과 항구까지 더욱 단단히 조여 왔다.',
          '사냥꾼 길드와 단속대는 더 이상 골목에 숨지 않고 대로를 활보했다. 개혁을 외치던 이름들은 지하로 숨어들거나 연대기에서 지워졌고, 사람들은 그 어두운 십 년을 「파국의 연대기」, 「마른 우물의 시대」라 불렀다.',
          '수많은 이상주의자가 사라진 뒤에도, 차가워진 세상 한구석엔 오직 계약과 은화의 무게만으로 살아남은 검 하나가 남아 있었다. 그는 구원자가 되지 못했으나, 자신이 책임지기로 한 이름들만은 끝내 굶기지 않았다.'
        ],
        quote: {
          portrait: 'kael',
          speaker: '카엘 델 · 회색 용병 대장',
          text: '「세상은 더 차가워졌고 놈들의 철권은 더 단단해졌지. 그래도 주머니 속 은화는 무겁고, 애들 이번 겨울 땔감은 구했다. 살아남은 놈이 다음 판을 기약하는 법이다.」'
        },
        keyVisual: '빗방울이 흐르는 객잔 창가 어둠 속, 촛불 하나만 켜진 탁자 앞에 대검을 기대 놓고 앉아 있는 카엘. 창밖으로 붉은 횃불을 든 계엄 순찰대 실루엣.',
        aftermath: {
          bran: '행방불명 (지하 망명)',
          rohan: '강경 귀족에게 실권 상실',
          servan: '약재망 붕괴 후 잠적',
          dorhan: '강제 증산 체제 저항',
          isolde_elio: '벨문 숲 깊숙이 은거',
          silas: '왕도 계엄 청부대장',
          corbin: '명령 불복종 혐의 좌천',
          garen_theo: '통행세 2배 폭등 (테오 승)'
        }
      },

      'N-280': {
        code: 'N-280',
        label: '히든 엔딩 · 오직 은화를 택한 검',
        kicker: 'HIDDEN CANONICAL ENDING · 회차 N-280 (단독 해금)',
        title: '오직 은화를 택한 검',
        sub: '히든 엔딩 — 어떤 깃발 아래에도 서지 않은 완벽한 계약자',
        theme: 'default',
        badges: ['은화를 택한 검 (단독 해금)'],
        closingScene: {
          scene: '새벽안개 깔린 국경 외곽 역참 · 마차 정차지',
          lines: [
            { speaker: '우편 길드장 헤인', role: '야간 우편 마차 길드장', portrait: null, text: '기막힌 밤이었소, 카엘 대장. 은폐파 암살대도, 항구 봉쇄 함대도, 로한 오르 본인의 대검까지 뚫고 이 마차를 한 톨도 안 깎이고 빼내 오다니. 송금 내역서 여기 있소. 1은화도 안 틀리고 정확하오.' },
            { speaker: '카엘 델', role: '회색 용병 대장', portrait: 'kael', text: '수수료는 떼었나?' },
            { speaker: '우편 길드장 헤인', role: '야간 우편 마차 길드장', portrait: null, text: '내 목숨값까지 지켜 줬는데 수수료를 받으면 길드 간판 내려야지. 그나저나 테오 아스 나으리한테 넘긴 사본 말이오… 진짜 원본 핵심 두 장은 아예 빼고 넘겼다면서?' },
            { speaker: '카엘 델', role: '회색 용병 대장', portrait: 'kael', text: '계약서에 ‘전체 페이지’라고는 안 적혀 있더군. 그 두 장은 브란 의원 책상 서랍에 우편으로 부쳐 뒀어. 어느 쪽이 이기든 한쪽으로 완전히 쏠리진 않을 거다.' },
            { speaker: '우편 길드장 헤인', role: '야간 우편 마차 길드장', portrait: null, text: '……세상에. 자넨 대체 누구 편이오?' },
            { speaker: '카엘 델', role: '회색 용병 대장', portrait: 'kael', text: '내 계약서 편이지.' }
          ]
        },
        paragraphs: [
          '영웅도, 반역자도 아니었다. 아르벤의 빗속에서 시작해 남부 항구와 성문 밖까지 뚫고 나온 사내의 손에 남은 것은 거창한 칭호가 아니라, 정확히 계산된 은화와 유족 송금 영수증 한 장뿐이었다.',
          '구십칠 년 전 봉인 기록은 온전히 공개되지도, 완전히 묻히지도 않은 채 일곱 세력 사이에 은밀히 흘러들어 갔다. 왕국은 어느 한쪽의 독주도 허락하지 않는 차가운 힘의 균형 속으로 접어들었고, 후대의 사가들은 그 밤을 움직인 미지의 중개자를 끝내 찾아내지 못했다.',
          '안개가 걷힌 국경 도로 위, 회색 외투의 용병은 어떤 깃발 아래에도 서지 않은 채 다음 의뢰가 기다리는 국경 너머로 조용히 사라졌다.'
        ],
        quote: {
          portrait: 'kael',
          speaker: '카엘 델 · 회색 용병 대장',
          text: '「저울이 어디로 기울든 내 검은 계약한 무게만큼만 움직인다. ……자, 다음 의뢰는 어디지?」'
        },
        keyVisual: '안개가 낮게 깔린 국경 외곽 흙길, 어떤 깃발도 보이지 않는 회색 새벽 속으로 대검을 메고 홀로 걸어 들어가는 카엘의 전신 실루엣.',
        aftermath: {
          bran: '익명 사본 입수 후 견제파 유지',
          rohan: '성문 외곽 패배 후 실각',
          servan: '암시장 약재상 복귀',
          dorhan: '중립 대장간 장인',
          isolde_elio: '사막·남부 이동 연구',
          silas: '세력 균형 속 암살 의뢰 지속',
          corbin: '항구 봉쇄선 재정비',
          garen_theo: '사본 누락에 격노하나 거래 유지'
        }
      }
    },

    // --- Simulator Save JSON Codex Hooks (ardel_v100_saves_codex.json) ---
    codexHooks: {
      silent_guardian: {
        stage: 3, speaker: '이졸데 녹스', portrait: 'isolde',
        text: '당신 눈빛… 이전에도 이름 없이 누군가를 지켜 낸 적이 있군요.',
        bonus: { kind: 'lore_only' }
      },
      mercenary_of_gold: {
        stage: 4, speaker: '테오 아스', portrait: 'theo',
        text: '소문은 익히 들었네. 금화의 무게를 정확히 아는 사내라고.',
        bonus: { kind: 'silver', amount: 15, label: '흥정 은화 +15' }
      },
      pact_of_intellect: {
        stage: 3, speaker: '엘리오', portrait: 'elio',
        text: '아, 이 냉각병 배합! 이전 기록에서 본 방식과 똑같아요!',
        bonus: { kind: 'coolant_rate', mult: 1.15, label: '냉각 게이지 충전 속도 +15%' }
      },
      empire_of_coin: {
        stage: 2, speaker: '가렌 브렉', portrait: 'garen',
        text: '사막 상단 장부에서 자네 이름을 봤소. 단골 특별가 적용해 주지.',
        bonus: { kind: 'shop_discount', amount: 2, label: '보급소 전 품목 -2 은화' }
      }
    }
  };

  // Resolve Stage 4 Finale Derived Route (after Stage 1~3 + Theo choice)
  function resolveDerivedRoute(alignment, scars, opts) {
    const o = opts || {};
    if (o.acceptedTheo || alignment <= -15) return STORY_DB.derivedRoutes.silver;
    if (scars >= 1 && alignment < 15) return STORY_DB.derivedRoutes.rift;
    if (alignment >= 15 && scars <= 1) return STORY_DB.derivedRoutes.reform;
    return scars >= 1 ? STORY_DB.derivedRoutes.rift : STORY_DB.derivedRoutes.reform;
  }

  // Backward-Compatible Dual-Mode Ending Resolver (Stage 1 standalone & Full Stage 1~4)
  function resolveCanonicalEnding(branch, scars, silver, alignment, opts) {
    const o = opts || {};
    const full = !!o.fullCampaign;
    const silverNeed = full ? 150 : 55;
    const carriageOk = o.carriageSaved !== false;
    if (branch === 'B' && scars === 1 && carriageOk && silver >= silverNeed && alignment <= -10) {
      return STORY_DB.endings['N-280'];
    }
    if (scars <= 0) {
      const idealThreshold = full ? 30 : 15;
      return alignment >= idealThreshold ? STORY_DB.endings['N-475'] : STORY_DB.endings['N-138'];
    }
    return alignment > 0 ? STORY_DB.endings['N-249'] : STORY_DB.endings['N-257'];
  }

  KAEL.DATA_STORY = {
    CHARACTERS,
    STORY_DB,
    resolveDerivedRoute,
    resolveCanonicalEnding
  };
})(window);
