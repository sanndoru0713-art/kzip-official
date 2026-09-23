#!/usr/bin/env bash
# Generates one Instagram photo per prompt file using OpenAI gpt-image-1 (image edit endpoint)
# with the two approved reference images attached for identity consistency.
# Requires: OPENAI_API_KEY in the environment and network access to api.openai.com.
set -euo pipefail
cd "$(dirname "$0")"
: "${OPENAI_API_KEY:?OPENAI_API_KEY is not set}"
for p in prompts/*.txt; do
  name=$(basename "$p" .txt)
  [ -f "out/$name.png" ] && { echo "skip $name (exists)"; continue; }
  echo "generating $name ..."
  curl -sS https://api.openai.com/v1/images/edits \
    -H "Authorization: Bearer $OPENAI_API_KEY" \
    -F model=gpt-image-1 \
    -F "image[]=@ref_face.webp" \
    -F "image[]=@ref_body.webp" \
    -F "prompt=<$p" \
    -F size=1024x1536 \
    -F quality=high \
    -F n=1 \
    -o "out/$name.json"
  python3 - "$name" <<'PY'
import json,base64,sys
n=sys.argv[1]; d=json.load(open(f"out/{n}.json"))
if "error" in d: print("ERROR", n, d["error"]["message"]); sys.exit(1)
open(f"out/{n}.png","wb").write(base64.b64decode(d["data"][0]["b64_json"]))
print("saved", f"out/{n}.png")
PY
done
