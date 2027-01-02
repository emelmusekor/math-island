# 숫자 섬 탐험대

수와 연산 문제를 맞히면 대포가 나가 파도 괴물을 물리치는 게임입니다. 학년마다 섬이 20곳 있습니다. 틀리면 푸는 방법이 그림으로 나오고, 틀린 문제는 두세 문제 뒤에 다시 나옵니다.

- 게임: https://emelmusekor.github.io/math-island/
- 선생님 안내: https://emelmusekor.github.io/math-island/teacher.html
- 대상: 초등 3~6학년 수학(수와 연산)

## 파일

| 파일 | 내용 |
|---|---|
| `index.html` | 화면 |
| `game.js` | 게임 진행 |
| `problems.js` | 학년별 문제 만들기 |
| `why.js` | 틀린 문제를 푸는 그림과 한 줄 설명 |
| `teacher.html` | 섬을 골라 주소와 QR 코드로 보내기, 선생님 안내 |
| `qr.js` | QR 코드 그리기(`LICENSE-qr.txt`) |

## 고치기

`index.html`을 브라우저에서 열면 바로 실행됩니다. 문제의 범위와 난이도는 `problems.js`에서 고칩니다. 새 문제 종류를 더하면 `why.js`에도 같은 이름(`m.t`)으로 그림을 더합니다. main 브랜치에 올리면 위 주소에 반영됩니다.
