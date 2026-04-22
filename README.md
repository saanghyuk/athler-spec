# Athler Spec — Vercel Deployment

이 문서는 `content/spec.md` 를 렌더링하여 웹으로 공유하기 위한 Next.js 앱입니다.

## 로컬에서 확인 (선택)

```bash
npm install
npm run dev
# http://localhost:3000
```

## 배포 (최초 1회)

### 1. GitHub 에 리포 만들기
```bash
cd athler-spec
git init
git add .
git commit -m "Initial: Athler spec site"
# GitHub 에서 private 리포 생성 후
git remote add origin https://github.com/<YOUR_USERNAME>/athler-spec.git
git push -u origin main
```

### 2. Vercel 에 연결
1. https://vercel.com 로그인 (GitHub 계정 연동)
2. **New Project** → 방금 만든 리포 선택 → **Deploy**
3. 끝. 자동으로 `https://athler-spec.vercel.app` 같은 URL 발급.

## 수정 (이후 계속)

`content/spec.md` 파일만 편집하면 됩니다.

- **로컬에서 수정** — `git add content/spec.md && git commit -m "update" && git push`
- **GitHub 웹 UI 에서 직접 수정** — 리포 → `content/spec.md` → 연필 아이콘 → 편집 → commit

Vercel 이 자동으로 재배포합니다 (30초~1분).

## 파일 구조

```
athler-spec/
├── app/
│   ├── layout.tsx      # 기본 레이아웃
│   ├── page.tsx        # spec.md 읽어서 렌더
│   └── globals.css     # 스타일
├── content/
│   └── spec.md         # ★ 여기만 수정하면 됨
├── package.json
├── tailwind.config.ts
└── ...
```
