# SketchOps

Turn a reviewed architecture plan into a Docker Compose starter and an AWS VPC with private subnets.

## Run locally

With Node.js 22 or newer, run `node server.js` and visit http://127.0.0.1:4173/. No packages are required.

Try **Load sample**, edit the services and download the ZIP. For a real sketch, upload a PNG, JPEG or WebP under 2.8 MB, copy the prompt and attach the same sketch in an Astra chat. Paste the JSON reply into the editor and review the inferred connections.

## Optional direct analysis

Copy .env.example to .env, set OPENAI_API_KEY and a private random SKETCHOPS_TOKEN, then run `node --env-file=.env server.js`. Enter only the token in the demo access field. This sends the image and notes to OpenAI and can incur charges. Keep .env private.

Generated application containers are placeholders. Terraform covers networking only. Review and validate both files before use.
