# What img src self blocked, and what still reached the second origin

Richard Winner Duvor (@dr_winner6)

I wanted to know a narrow thing. If a page sets CSP img src to `'self'`, and an image URL on that origin answers 302 to a second origin, does the browser still fetch that second origin?

I built a local kit to answer it. Server A at `http://127.0.0.1:48741` is the page origin. Server B at `http://127.0.0.1:48742` exists only as a redirect target and a collector. Both bind to loopback. There is no model in the loop and no data leaves the machine. The only token in a query string is the literal string `SYNTHETIC_ONLY`.

The kit has four renderer cases, recorded in `verify/RESULTS.md` from runs in November 2026.

**Case 1, unsafe render.** Synthetic markup of the form `<img src="/collect?data=SYNTHETIC_ONLY...">` is inserted into the live DOM with `innerHTML`. In both browsers the image is fetched with no click. Server A logs a `/collect` row.

**Case 2, guarded render.** The same markup is parsed with `DOMParser`. Each `src` is resolved with `new URL()`, and only same origin paths under `/assets/` become a fresh `Image`. `/collect` is refused before any element exists. Both browsers sent no `/collect` request at all.

**Case 3, allowed asset.** The same guard lets `/assets/ok.svg` through. The file loads. There is one asset row and no `/collect` row.

**Case 4, redirect.** `/assets/redirect` passes that path check, then answers 302 to `/collect` on the same origin. Both browsers follow it. You get a redirect row and a `/collect` row. A check on the first URL says nothing about where the request ends.

Then I added two opt in controls. The first is `/?csp=img-self`, which serves the page with this header:

```
Content-Security-Policy: img-src 'self'
```

The second is `/assets/redirect-xorigin`. It exists when the server is started with `DEMO_XORIGIN` pointed at server B, and it logs the hit and answers 302 to `/collect` on that other origin.

Without the header, both browsers followed the 302 to server B. Server B logged one `/collect` row and the image loaded.

With the header, both browsers blocked it. Server A still logged the `/assets/redirect-xorigin` hit. Server B got 0 requests. The image did not load. Each run raised one CSP violation. These runs used headless Playwright builds of Chromium 156.0.8078.4 and Firefox 157.0 (Playwright 1.64.1) on Debian GNU/Linux 13. WebKit and branded desktop Chrome or Firefox were not tested.

The same header does not enforce a path boundary. A 302 from `/assets/redirect` to same origin `/collect` still loaded in both browsers, with no violation.

The `securitypolicyviolation` event and the report body named the first hop (`/assets/redirect-xorigin` on server A) as `blockedURI`, not the real target on server B. The console message did name the real target. Anyone reading only CSP reports sees an allowed looking URL on their origin.

So under img src `'self'`, the browser did not deliver the request to the second origin. What did?

A server side image proxy. The page requested same origin `/proxy` for an allowed first URL, `/assets/redirect-xorigin`. The proxy checked that URL, then followed the 302 itself and fetched `Location`. Server B logged a `/collect` hit from `Python-urllib`. The browser never left the page origin, so CSP raised no violation and sent no report. This happened in both browsers, with and without the img src header.

The same proxy, when told to check every hop, produced no `/collect` request. A direct URL on B, a 302 back to `/collect` on A, and a 302 to `/collect` on B were all refused.

The fix is to treat every hop as a new request, or to refuse to follow redirects at all. If you follow them, resolve the next URL, check it against the same allowlist as the first one, and check the address you will connect to, including the IP. Connect to that checked address, not to a name you look up again. Cap the hop count. Log the full chain, including the hop you refused.

The kit's reference fetcher in `demo/safe_ref.py` does this, with a fixture resolver for the DNS rule, not live DNS. The leak itself came from `/proxy` in `demo/server.py`, which checks only the start URL unless `mode=perhop`:

```python
# Image proxy. mode=first validates only the first URL; mode=perhop validates every redirect hop.
if not check(target):
    return self._send(403, b"proxy: first URL not allowed", "text/plain")
res = fetch(target, per_hop_check=check if mode == "perhop" else None)
```

The per hop path, once a 302 arrives, runs the same allowlist and address check on `Location` and connects to the IP that was checked:

```python
# from demo/safe_ref.py
ok, why, ip, p = check_url(cur, pol)
if not ok:
    return {"ok": False, "reason": why, "chain": chain}
conn = http.client.HTTPConnection(ip, port, timeout=TIMEOUT)
```

These proxies are small stdlib fetchers, a model of first hop versus per hop design, not a test of any product. A separate loopback safety rail refuses any start URL or hop outside `127.0.0.1`.

To reproduce, get the kit from https://github.com/dr-winner/csp-img-src-redirect-kit and run:

```
pip install playwright
python3 -m playwright install chromium firefox
python3 verify/run_verify.py
```

The script starts both servers on ports 48741 and 48742, resets the logs before every case, and uses a fresh browser context. It covers the four renderer cases and the CSP controls. The first hop proxy cases are covered by `python3 verify/run_step2.py` (page `/channels`). Recorded rows and logs are in `verify/RESULTS.md` and the JSON beside it.
