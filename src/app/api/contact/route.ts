const maxBytes = 32768;

function rejected(status: number) {
  return Response.json({ accepted: false }, { status });
}

async function readFields(request: Request) {
  if (!request.body) return null;
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let body = "";
  let length = 0;
  while (true) {
    const {done, value} = await reader.read();
    if (done) break;
    length += value.byteLength;
    if (length > maxBytes) {
      await reader.cancel();
      return null;
    }
    body += decoder.decode(value, {stream: true});
  }
  const fields = JSON.parse(body + decoder.decode());
  if (!fields || typeof fields !== "object" || Array.isArray(fields) || fields.website) return null;
  const field = (key: string) => typeof fields[key] === "string" ? fields[key].trim() : "";
  const name = field("name");
  const email = field("email");
  const phone = field("phone");
  const message = field("message");
  const digits = phone.replace(/\D/g, "");
  if (!name || name.length > 100 || /[\r\n]/.test(name) ||
      !message || message.length > 4000 || email.length > 254 ||
      !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(email) ||
      !/^[+0-9(). -]{7,35}$/.test(phone) || digits.length < 7 || digits.length > 15) return null;
  return {name, phone, email, message};
}

export async function POST(request: Request) {
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json") return rejected(415);
  if (request.headers.get("sec-fetch-site") === "cross-site") return rejected(403);
  const fields = await readFields(request).catch(() => null);
  if (!fields) return rejected(400);

  // Only return validated, allowlisted fields for the browser to send.
  return Response.json({fields}, {headers: {"Cache-Control": "no-store"}});
}
