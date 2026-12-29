// Runs in the game's page before the Unity loader. GitHub refuses files over 100 MB, so sync-webgl.mjs cuts the data file into parts;
// this answers the loader's request for the whole file by streaming the parts one after another. Unity never sees the parts.
(function (data) {
  const browserFetch = window.fetch.bind(window);
  const attempts = 4;

  async function openPart(part, version) {
    const url = new URL('Build/' + part.name, window.location.href);
    url.search = version;
    const response = await browserFetch(url.href);
    if (!response.ok || !response.body) throw new Error('Could not load ' + part.name + ' (' + response.status + ')');
    return response.body.getReader();
  }

  // Sends one part on; after a dropped connection it asks for that part again and skips the bytes already sent.
  async function sendPart(part, version, controller, isCancelled) {
    let sent = 0;
    for (let attempt = 1; ; attempt++) {
      let reader;
      try {
        reader = await openPart(part, version);
        let position = 0;
        for (;;) {
          const { done, value } = await reader.read();
          if (isCancelled()) return reader.cancel();
          if (done) break;
          const skip = Math.min(value.length, Math.max(0, sent - position));
          position += value.length;
          if (position > part.bytes) throw new Error(part.name + ' is too long');
          if (skip < value.length) {
            controller.enqueue(skip ? value.subarray(skip) : value);
            sent = position;
          }
        }
        if (position !== part.bytes) throw new Error(part.name + ' is incomplete');
        return;
      } catch (error) {
        if (reader) reader.cancel().catch(function () {});
        if (attempt === attempts || isCancelled()) throw error;
        await new Promise(function (resolve) { setTimeout(resolve, 500 * attempt); });
      }
    }
  }

  window.fetch = function (input, init) {
    const url = new URL(typeof input === 'string' ? input : input.url || String(input), window.location.href);
    if (!url.pathname.endsWith('/Build/' + data.name)) return browserFetch(input, init);
    const headers = { 'Content-Length': String(data.bytes), 'Content-Type': 'application/octet-stream', 'ETag': data.etag };
    const asked = new Headers((init && init.headers) || {}).get('If-None-Match');
    if (asked === data.etag) return Promise.resolve(new Response(null, { status: 304, headers: headers }));
    if (init && init.method === 'HEAD') return Promise.resolve(new Response(null, { headers: headers }));
    let cancelled = false;
    const body = new ReadableStream({
      async start(controller) {
        try {
          for (const part of data.parts) await sendPart(part, url.search, controller, function () { return cancelled; });
          if (!cancelled) controller.close();
        } catch (error) {
          if (!cancelled) controller.error(error);
        }
      },
      cancel() { cancelled = true; },
    });
    return Promise.resolve(new Response(body, { headers: headers }));
  };
})(__DATA__);
