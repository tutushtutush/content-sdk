# Quickstart: check the move

Node 22 and `npm install`; network access to `https://content-api-test-fra.onrender.com` (it may take a while to wake). No secrets.

1. `CONTENT_SDK_LIVE=1 npm test -- tests/live`: all cases pass.
2. `git grep -nE 'content-api-test\.onrender|listings-test-nine' -- . ':!specs'`: no output.
3. By hand, for the owner: the browser check of spec 002 quickstart step 5, with the new address in `data-api-base-url` and the page served from `https://listings-test-fra.vercel.app` or `http://localhost:3000`.
