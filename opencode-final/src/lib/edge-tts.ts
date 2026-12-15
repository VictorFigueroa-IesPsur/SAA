import { randomBytes } from "node:crypto";

const TRUSTED_CLIENT_TOKEN = "6A5AA1D4EAFF4E9FB37E23D68491D6F4";
const WSS_URL = `wss://speech.platform.bing.com/consumer/speech/synthesize/readaloud/edge/v1?TrustedClientToken=${TRUSTED_CLIENT_TOKEN}`;
const VOICE = "es-ES-ElviraNeural";
const OUTPUT_FORMAT = "audio-24khz-48kbitrate-mono-mp3";

function escapeXml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export async function synthesizeEdgeTts(text: string, voice = VOICE): Promise<Buffer> {
  const ws = new WebSocket(WSS_URL);
  const requestId = randomBytes(16).toString("hex");
  const chunks: Buffer[] = [];

  return await new Promise<Buffer>((resolve, reject) => {
    const timeout = setTimeout(() => {
      try { ws.close(); } catch {}
      reject(new Error("TTS timeout"));
    }, 15000);

    const fail = (error: unknown) => {
      clearTimeout(timeout);
      try { ws.close(); } catch {}
      reject(error instanceof Error ? error : new Error(String(error)));
    };

    ws.addEventListener("error", () => fail(new Error("TTS websocket error")));
    ws.addEventListener("close", () => {
      clearTimeout(timeout);
      if (chunks.length > 0) resolve(Buffer.concat(chunks));
    });
    ws.addEventListener("message", async (event) => {
      try {
        const data = event.data;
        if (typeof data === "string") {
          if (data.includes("turn.end")) {
            clearTimeout(timeout);
            try { ws.close(); } catch {}
            resolve(Buffer.concat(chunks));
          }
          return;
        }
        const buf = Buffer.from(data instanceof ArrayBuffer ? data : await (data as Blob).arrayBuffer());
        // Binary messages have a header separated by \r\n\r\n
        const headerEnd = buf.indexOf("\r\n\r\n");
        if (headerEnd >= 0) {
          const header = buf.subarray(0, headerEnd).toString("utf8");
          if (header.includes("Path:audio")) {
            chunks.push(buf.subarray(headerEnd + 4));
          }
        } else {
          chunks.push(buf);
        }
      } catch (e) {
        fail(e);
      }
    });

    ws.addEventListener("open", () => {
      const config = JSON.stringify({
        context: { synthesis: { audio: { metadataoptions: { sentenceBoundaryEnabled: "false", wordBoundaryEnabled: "false" }, outputFormat: OUTPUT_FORMAT } } },
      });
      ws.send(`X-Timestamp:${new Date().toString()}\r\nContent-Type:application/json; charset=utf-8\r\nPath:speech.config\r\n\r\n${config}`);
      const ssml = `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='es-ES'><voice name='${voice}'><prosody pitch='+0Hz' rate='+0%' volume='+0%'>${escapeXml(text)}</prosody></voice></speak>`;
      ws.send(`X-RequestId:${requestId}\r\nContent-Type:application/ssml+xml\r\nX-Timestamp:${new Date().toString()}\r\nPath:ssml\r\n\r\n${ssml}`);
    });
  });
}
