# 판 밑에 깔리는 소리

게임마다 둘이다. 사람이 녹음하거나 연주한 것이 아니라 이 컴퓨터에서 돌린 모델이 만들었다.
어떤 노래나 작곡가를 흉내 내라고 시키지 않았다(글은 `tools/game-studio/sound/beds.json`).

| 파일               | 무엇                     | 모델                                                                                                               | 라이선스                                   |
| ------------------ | ------------------------ | ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------ |
| `<게임>-place.mp3` | 장소의 소리(파도·모닥불) | [MOSS-SoundEffect v2.0](https://huggingface.co/OpenMOSS-Team/MOSS-SoundEffect-v2.0)                                | Apache-2.0                                 |
| `<게임>-music.mp3` | 배경 음악(노래 없음)     | [ACE-Step 1.5](https://huggingface.co/ACE-Step/Ace-Step1.5) turbo ([코드](https://github.com/ACE-Step/ACE-Step-1.5)) | MIT                                        |

고를 때 [CLAP](https://huggingface.co/laion/larger_clap_general)(Apache-2.0)을 썼다. 소리에는
들어 있지 않다.

## 꼴

- 장소의 소리: 49초, 모노 24kHz 48kbps. **가운데 48초만 되풀이한다.** 앞뒤 0.5초는 이어지는
  소리를 더 담아 둔 덤이다. mp3 가 앞뒤에 붙이는 빈 시간이 브라우저마다 달라도 이음매가
  나지 않는다. 길이를 바꾸면 `src/utils/games/table-bed-tracks.ts` 의 `LOOP_S`·`LOOP_PAD_S`
  도 같이 고친다.
- 음악: 한 번 흐르고 50초 쉰다. 스테레오 32kHz 80kbps.
- 둘 다 -20 LUFS. 게임에서 내는 크기는 `table-bed-tracks.ts` 의 `PLACE_LEVEL`·`MUSIC_LEVEL`.

## 만드는 방법

`BED_MODELS` 아래에 `moss`·`moss-weights`(MOSS 소스와 무게), `ace`(ACE-Step 소스, 무게는
그 안의 `checkpoints`), `clap` 을 받아 두고 `tools/game-studio/sound/` 에서

1. `places_mps.py` — MOSS 소스의 엔비디아 전용 줄을 맥에서도 돌게 고친다(한 번만)
2. `places.py <게임>`, `music.py <게임>` — 씨앗 셋(11·22·33)으로 만든다
3. `pick_beds.py place|music <게임>` — 글과 얼마나 맞는지, 목소리가 섞였는지, 갑자기
   커지는 곳이 있는지를 재어 줄 세운다
4. `export_beds.py place|music <게임>` — 줄이고 크기를 맞춰 이 폴더에 넣는다

어느 씨앗을 골랐는지는 `picks.json` 에 있다. 파일이 빠지거나 길이가 어긋나면
`tests/unit/utils/games/table-bed-files.test.ts` 가 막는다.
