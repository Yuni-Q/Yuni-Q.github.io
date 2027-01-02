# 세븐원더스 듀얼 삽화

이 폴더의 webp 는 모두 이 게임을 위해 새로 만든 그림이다. 실제 보드게임의
카드나 표지를 옮기거나 참고 그림으로 넣지 않았다.

- 모델: [Runpod/FLUX.2-klein-4B-mflux-4bit](https://huggingface.co/Runpod/FLUX.2-klein-4B-mflux-4bit)
  (원본 black-forest-labs/FLUX.2-klein-4B), 라이선스 Apache-2.0
- 도구: mflux `mflux-generate-flux2`, 4 스텝. 맥 한 대에서 글로만 만들었다
- 크기: 원더 768x576 → 384x288, 카드 장면 832x416 → 256x128. 사방 2.5% 를
  잘라내고(칠하다 만 종이 끝이 비친다) webp 로 줄였다

프롬프트의 뼈대는 하나다. 원더는 가운데 주제만 바꾸었고, 카드 장면은
팔레트 자리에 종류 색(`kind-palette.ts` 의 `KIND_HEX`)을 말로 옮겨 넣었다.

> Gouache painting, storybook illustration of **〈주제〉**, golden late
> afternoon sunlight from the left, long soft shadows, visible matte brush
> strokes, simple bold shapes, uncluttered background, ancient Mediterranean
> palette of ochre, terracotta, cream and teal, painting fills the whole frame
> edge to edge

## 이름과 씨앗

원더는 `card-data.ts` 의 원더 id, 카드 장면은 `card-` + `card-scenery.ts` 의
장면 이름이다.

| 원더      | 씨앗 | 원더       | 씨앗 |
| --------- | ---- | ---------- | ---- |
| pyramids  | 33   | sphinx     | 66   |
| colossus  | 66   | circus     | 99   |
| library   | 22   | appian     | 22   |
| zeus      | 102  | lighthouse | 88   |
| mausoleum | 44   | gardens    | 22   |
| artemis   | 77   | piraeus    | 22   |

| 종류   | 장면(씨앗)                          |
| ------ | ----------------------------------- |
| 원자재 | forest(22) quarry(11) clayhill(33)  |
| 가공재 | kiln(22) papyrus(88)                |
| 시민   | temple(99) aqueduct(88) rotunda(88) |
| 과학   | observatory(33) stoa(33)            |
| 군사   | fortress(33) camp(88)               |
| 상업   | market(88) harbor(88)               |
| 길드   | hall(33) guildhouse(33)             |

장당 25KB, 모두 700KB 를 넘기지 않는다
(`seven-wonders-duel-3d-art-images.test.ts` 가 지킨다).
