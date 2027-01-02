# 게임 로비의 그림

이 폴더의 webp 는 모두 이 로비를 위해 새로 만든 그림이다. 실제 보드게임의
표지·로고·캐릭터를 옮기거나 참고 그림으로 넣지 않았고, 사람은 그리지 않았다.

- 모델: [Runpod/FLUX.2-klein-4B-mflux-4bit](https://huggingface.co/Runpod/FLUX.2-klein-4B-mflux-4bit)
  (원본 black-forest-labs/FLUX.2-klein-4B), 라이선스 Apache-2.0
- 도구: mflux, 4 스텝. 맥 한 대에서 글로만 만들었다
- 크기: 표지 832x1040 → 560x700, 장면은 1000x1000 과 640x512
- 프롬프트는 `tools/game-studio/art/covers.py`, 고른 씨앗은 같은 폴더의
  `cover-picks.json` 이 원본이다. 여기 다시 옮겨 적지 않는다

새 게임의 표지를 더하는 법은 `docs/game-studio.md` 의 「AI 그림과 목소리」.
