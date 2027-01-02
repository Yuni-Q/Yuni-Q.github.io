# 한밤의 늑대인간 사회자

사람이 녹음한 것이 아니라 이 컴퓨터에서 돌린 음성 합성 모델이 만든 소리다.
세븐원더스 듀얼의 진행 멘트(`../seven-wonders-duel/`)와 같은 목소리, 같은 방법이다.

- 모델: [Qwen3-TTS-12Hz-1.7B-CustomVoice](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice)
  (Apache-2.0). 실행은 `mlx-community/Qwen3-TTS-12Hz-1.7B-CustomVoice-8bit` +
  [mlx-audio](https://github.com/Blaizzy/mlx-audio)
- 화자: 모델에 들어 있는 기본 화자 `Sohee`(한국어). 목소리를 복제하지 않았다
- 말투 지시: 「차분하고 담백한 진행자처럼, 일정한 빠르기로 또박또박 말해 주세요.」
- 글: `src/utils/games/werewolf/voice-lines.ts` 의 `WEREWOLF_VOICE_LINES`. 파일
  이름이 그 열쇠다. 어떤 차례로 말하는지는 `narration.ts` 의 `nightScript` 에 있다

## 만든 방법

`tools/game-studio/voice/` 의 도구를 그대로 쓴다(`LINES_FILE`·`LINES_VAR` 로 위
파일을 가리킨다).

1. 멘트마다 여러 번 만들어 whisper-large-v3-turbo 로 받아쓰고, 글과 맞는 것 가운데
   높이와 빠르기가 전체의 가운데에 가까운 것을 고른다.
2. 앞뒤 무음을 자르고 쉼을 0.28초로 줄인 뒤 -16 LUFS 안팎으로 맞춘다.
3. mp3 mono 24 kHz 56 kbps.

## 하나만 다르게 만든 것

`count`(「셋, 둘, 하나」)는 **쉼을 줄이지 않았다.** 화면의 숫자가 말과 함께 바뀌어야
해서, 말이 나오는 간격을 재어 `COUNT_BEAT_MS` 에 적어 두었다. 다시 만들면 그 값도
같이 고친다.

멘트를 고치면 소리도 같이 만들어야 한다. 파일이 빠지거나 한 장 40 KB·모두 600 KB 를
넘으면 `werewolf-voice-lines.test.ts` 가 막는다.
