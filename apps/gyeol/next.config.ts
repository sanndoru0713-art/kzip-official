import type { NextConfig } from "next";
import path from "path";

// BUILD_TARGET=app 이면 스토어 앱에 넣을 정적 파일(out/)로 내보냅니다. (scripts/build-app.sh 참고)
const forApp = process.env.BUILD_TARGET === "app";

const nextConfig: NextConfig = {
  outputFileTracingRoot: path.join(__dirname),
  ...(forApp ? { output: "export" as const } : {}),
};

export default nextConfig;
