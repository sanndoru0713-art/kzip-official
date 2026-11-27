#!/usr/bin/env bash
# 스토어 앱용 빌드: 화면을 정적 파일(out/)로 내보낸 뒤 Capacitor 프로젝트에 복사합니다.
# 상담 API는 앱에 들어가지 않고 서버에서 따로 돌아가므로, 서버 주소를 꼭 넘겨야 합니다.
#   NEXT_PUBLIC_API_BASE=https://내-서버-주소 ./scripts/build-app.sh
set -euo pipefail
cd "$(dirname "$0")/.."

if [ -z "${NEXT_PUBLIC_API_BASE:-}" ]; then
  echo "NEXT_PUBLIC_API_BASE(상담 서버 주소)를 지정해 주세요." >&2
  exit 1
fi

# 정적 내보내기는 서버 API를 포함할 수 없어 빌드하는 동안만 잠시 빼 둡니다.
stash="$(mktemp -d)"
mv src/app/api "$stash/api"
trap 'mv "$stash/api" src/app/api; rmdir "$stash"' EXIT

BUILD_TARGET=app npx next build
[ "${SKIP_CAP_SYNC:-}" = "1" ] || npx cap sync
