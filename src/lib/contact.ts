const destination = "framethevision1@gmail.com";

export async function deliverContact(fields: {name:string; phone:string; email:string; message:string}) {
  try {
    const response = await fetch("https://formsubmit.co/ajax/" + destination, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",

      },
      body: JSON.stringify({
        name: fields.name, phone: fields.phone, email: fields.email, message: fields.message,
        _subject: "Frame The Vision | New website inquiry",
        _template: "table",
      }),
      signal: AbortSignal.timeout(14000),
      redirect: "error",
    });
    if (!response.ok) { console.warn("Contact provider HTTP status", response.status); return false; }
    const result = await response.json();
    // HTTP 200 can also be an activation request or a provider error.
    if ((result?.success !== true && result?.success !== "true") ||
        /activat|confirm your|verif|captcha|spam|error|failed/i.test(String(result.message))) {
      console.warn("Contact submission not accepted", /activat/i.test(String(result.message)) ? "activation required" : "provider rejected");
      return false;
    }
    return true;
  } catch (error) {
    console.warn("Contact provider unavailable", error instanceof Error ? error.name : "unknown");
    return false;
  }
}
