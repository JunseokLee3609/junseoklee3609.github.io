# Junseok Lee · Library & Explore

[site.yml](site.yml)에서 표시 이름을 바꿀 수 있습니다. **`show_samples: false`로 바꾸면** 예시 글을 삭제하지 않고도 웹페이지·주제·시리즈·검색에서 제외합니다. 예시 글을 본인 글로 고쳐 썼다면 해당 글의 `sample: true`를 지우세요.

## 단독 글 쓰기

```sh
cp -n templates/post.qmd notes/my-note.qmd
```

새 파일의 제목과 내용을 바꾸고, 공개할 준비가 되면 `draft: true`를 지웁니다. **`notes/` 바로 아래의 `.qmd` 파일만** 글로 인식합니다. 파일명은 영문 소문자, 숫자와 하이픈을 권장합니다. 바꾸면 주소도 바뀝니다.

```markdown
---
topic: 프로그래밍
date: 2026-04-01
summary: 같은 숫자라도 표현 방식에 따라 계산 결과가 달라지는 이유.
---

# 왜 0.1과 0.2의 합은 정확히 0.3이 아닐까?

여기에 본문을 씁니다.

## 이진수로 표현하기
```

- `topic`에는 원하는 주제를 적습니다. 새 주제는 자동으로 생기고 생략하면 '기타'로 표시됩니다.
- `date`는 선택 사항입니다. 숫자형 `order`가 작을수록 주제 내에서 먼저 표시되고, 같은 순위에서는 최신 글부터 보여 주며 예시 글은 맨 뒤로 보냅니다. `summary`를 생략하면 첫 문단을 사용합니다.
- 마크다운, 코드 블록, `$E=\hbar\omega$` 같은 수식을 지원합니다. 소제목은 `##`를 사용하세요.
- `draft: true`인 글은 사이트와 검색에는 없지만 **공개 저장소에 커밋하면 원고 자체는 공개됩니다.** 비공개 원고를 커밋하지 마세요. `figures/`는 폴더 전체가 사이트에 복사됩니다.

## 책, 강의, 연재 글

같은 시리즈의 글에 같은 `series`와 서로 다른 `chapter` 번호를 넣습니다. 주제 하나에 여러 시리즈와 단독 글이 공존할 수 있습니다. 예를 들어 아래 세 줄은 책과 관계없는 연재입니다.

```yaml
topic: 사진
series: 필름 카메라 입문
chapter: "01"
```

기존 『Quantum Field Theory for the Gifted Amateur』 4장은 `cp -n templates/chapter.qmd notes/qft-04.qmd`로 시작하세요. [1장 예시](notes/qft-01.qmd)에는 `$$...$$ {#eq-action}` 형태의 식과 같은 글 안에서 참조하는 `@eq-action`이 있습니다. 다른 글은 `[노트](qft-01.qmd)`처럼, 그림은 `![설명](../figures/modes.svg)`처럼 연결합니다.

## Topics, Library와 Explore

- `topics.html`은 주제별 문서와 실습을 함께 찾는 독립 목차입니다. 새 글은 `topic`으로 자동 분류됩니다. 실습 묶음과 영문 별칭은 `web/topics.mjs`에서 관리합니다. 예: `topics.html#reco`. Explore의 순서는 바뀌지 않습니다.
- `notes/*.qmd`에서 글을 관리합니다. `web/library.mjs`의 `areas`에서 주제를 묶으며, 목록에 없는 새 주제도 자동으로 표시됩니다. 기존 주제·시리즈 URL은 바뀌지 않습니다.
- 예: `scenes: [tracks-cms, reco-cms-track]`처럼 적으면 글의 끝과 실습 상단에 서로를 가리키는 링크를 만듭니다. 같은 장면을 두 글에 지정할 수 없습니다. 장면 이름은 `web/explorer.mjs`에서 확인하세요. 검색에는 글과 실습이 함께 나옵니다.
- `pbpb/`는 PbPb 전용 정적 내보내기입니다. 교체할 때는 독립 내보내기의 출력만 사용하고 원본 저장소나 다른 프로젝트를 복사하지 마세요. 내보낸 파일 전체가 공개될 수 있으니 사진 출처와 공개 범위를 확인하세요. 웹사이트용 탐색 링크는 빌드할 때만 적용됩니다.
- 궤적 재구성 실습은 `notes/cms-tracking.qmd`의 `<!-- tracking-exercise -->` 위치에 표시되며 내보낸 예제의 실제 계산 결과를 사용합니다.

## 미리보기

새 컴퓨터에는 Node.js 22.12 이상(권장 24)을 설치하고 처음 한 번 `npm ci --ignore-scripts`를 실행합니다.

```sh
npm test                    # 웹 빌드와 링크·수식·목록 검사
open _site/index.html       # macOS
```

수정 후 `npm run build`를 실행하고 새로고침하세요. `_site/`는 매번 새로 만들어집니다. Python 3이 있으면 `npm run preview`로 [로컬 서버](http://127.0.0.1:4310/)를 열 수도 있습니다. 검색 단축키는 ⌘K 또는 Ctrl+K입니다.

**웹에는 책 목차를 편집할 필요가 없습니다.** `_quarto.yml`과 `index.qmd`는 기존 물리학 원고를 별도 책으로 엮을 때만 씁니다. Quarto CLI에서 `quarto render --to epub`을 실행하면 책 목차에 명시한 파일로 `_book/`에 만듭니다. 책에는 블로그의 예시 숨김 설정이 적용되지 않습니다. 웹은 Markdown, KaTeX와 일부 수식 참조만 지원하므로 Quarto 전용 기능이나 자동 문헌 인용은 웹에서 별도로 확인하세요.

## GitHub Pages

1. GitHub에 **빈 저장소**를 만듭니다. 공개할 예시 글과 원고를 먼저 확인합니다.
2. **Settings → Pages → Build and deployment → Source**에서 **GitHub Actions**를 고릅니다.
3. 로컬 `main` 브랜치에서 아래를 실행합니다. 첫 커밋 및 첫 원격 연결에만 해당하는 예시입니다. `OWNER/REPO`를 실제 저장소로 바꾸세요.

```sh
npm test
git add .github/workflows/pages.yml .gitignore README.md site.yml _quarto.yml index.qmd notes references.qmd references.bib templates web tokens.css package.json package-lock.json
git status --short
git commit -m "Publish personal blog"
git remote add origin https://github.com/OWNER/REPO.git
git push -u origin main
```

그림이 있다면 커밋 전에 `git add figures/그림파일명`으로 추가하세요. 이후 `main`에 푸시할 때마다 [배포 작업](.github/workflows/pages.yml)이 웹 검사를 실행하고 `_site/`만 배포합니다. **Actions → Publish blog**에서 결과와 주소를 확인하거나 **Run workflow**로 다시 실행할 수 있습니다.
