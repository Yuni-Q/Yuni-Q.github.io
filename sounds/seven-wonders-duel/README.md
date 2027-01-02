# 세븐원더스 듀얼 진행 멘트

사람이 녹음한 것이 아니라 이 컴퓨터에서 돌린 음성 합성 모델이 만든 소리다.

- 모델: [Qwen3-TTS-12Hz-1.7B-CustomVoice](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice)
  (Apache-2.0). 실행은 `mlx-community/Qwen3-TTS-12Hz-1.7B-CustomVoice-8bit` +
  [mlx-audio](https://github.com/Blaizzy/mlx-audio)
- 화자: 모델에 들어 있는 기본 화자 `Sohee`(한국어). 목소리를 복제하지 않았다
- 말투 지시: 「차분하고 담백한 진행자처럼, 일정한 빠르기로 또박또박 말해 주세요.」
- 글: `src/utils/games/seven-wonders-duel/voice-lines.ts` 의 `DUEL_VOICE_LINES`.
  파일 이름이 그 열쇠다. 한 수에 여러 일이 겹치면 차례로 이어 튼다(「한 번
  더 둡니다」 도 원더와 따로 있다). 「제우스 상」·「대 스핑크스」 는 붙여 써서 읽혔다

## 만든 방법

1. 멘트마다 5~13번 만든다(`language=korean`, `temperature=0.7`).
2. whisper-large-v3-turbo 로 받아써 발음이 맞는 것만 남기고, 높이와 빠르기가
   전체의 가운데에 가까운 것을 고른다.
3. 앞뒤 무음을 자르고 문장 사이를 0.28초로 줄인 뒤 -16 LUFS·피크 -1.5 dB 안팎으로
   맞춘다.
4. mp3 mono 24 kHz 56 kbps. 아이폰 사파리와 코덱 없는 크로미움에서 모두 풀린다.

멘트를 고치거나 원더를 더하면 소리도 같이 만들어야 한다. 파일이 빠지거나 한 장
30 KB·모두 600 KB 를 넘으면 `duel-voice-lines.test.ts` 가 막는다.
