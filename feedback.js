// The form posts to Kavexo's own Apps Script endpoint, which emails the
// submission to Kavexo. No outside form service, no address on any page.
const ENDPOINT = "https://script.google.com/macros/s/AKfycbw4fiEICv5xUEc1nJk64yZNjsgOqnFfUiGfkoKjgirS1CGl0mVcMKZkdd_rJQmfOK84/exec";

const form = document.getElementById("feedback");
const sent = document.getElementById("sent");
const button = form.querySelector("button[type=submit]");
const details = form.elements.details;
const detailsError = document.getElementById("details-error");
const failed = document.getElementById("failed");
const hints = {
  Suggestion: "What would you like to see, and why?",
  Report: "What happened, and what did you expect instead?",
  Other: "Anything else you want us to know.",
};

const setHint = () => {
  document.getElementById("details-hint").textContent = hints[form.elements.type.value];
};

const showDetailsError = (show) => {
  detailsError.hidden = !show;
  details.setAttribute("aria-invalid", String(show));
};

const showFailure = (text) => {
  const link = document.createElement("a");
  link.href = "https://x.com/kavexoai";
  link.textContent = "@kavexoai on X";
  failed.replaceChildren(text + " Your words are still here. Try again, or message ", link, ".");
  failed.hidden = false;
};

form.noValidate = true;
button.disabled = false;
setHint();

form.addEventListener("change", (event) => {
  if (event.target.name === "type") setHint();
});

details.addEventListener("input", () => {
  if (details.value.trim()) showDetailsError(false);
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (button.disabled) return;
  failed.hidden = true;

  const type = form.elements.type.value;
  const text = details.value.trim();
  const contact = form.elements.contact.value.trim();
  showDetailsError(!text);
  if (!text) {
    details.focus();
    return;
  }

  const message = { type, details: text, _subject: `Kavexo site — ${type}`, _template: "table" };
  if (contact) message.contact = contact;

  button.disabled = true;
  button.textContent = "Sending…";
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), 20000);
  try {
    // Apps Script answers cross-origin requests with an opaque response, so
    // a request that completes without a network error counts as handed off.
    await fetch(ENDPOINT, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(message),
      signal: stop.signal,
    });

    document.getElementById("sent-type").textContent = type;
    document.getElementById("sent-details").textContent = text.length > 280 ? text.slice(0, 280).trimEnd() + "…" : text;
    document.getElementById("sent-next").textContent = contact
      ? "If we have a question or an answer, we’ll use the contact you left."
      : "You didn’t leave a contact, so we can’t reply to this one.";
    form.reset();
    setHint();
    form.hidden = true;
    sent.hidden = false;
    sent.focus({ preventScroll: true });
    sent.scrollIntoView({ block: "nearest" });
  } catch (error) {
    showFailure(error.name === "AbortError"
      ? "This is taking too long, so we can’t tell if it was sent."
      : "That didn’t send.");
  } finally {
    clearTimeout(timer);
    button.disabled = false;
    button.textContent = "Send";
  }
});

document.getElementById("again").addEventListener("click", () => {
  sent.hidden = true;
  form.hidden = false;
  details.focus();
});
