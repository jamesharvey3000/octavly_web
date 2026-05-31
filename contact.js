// Async contact-form submission.
//
// SETUP — one-time:
//   1. Sign up at https://formspree.io (free, 50 submissions/month).
//   2. Create a form. Formspree gives you a URL like
//      https://formspree.io/f/xpzgkroa  — copy the part after /f/.
//   3. Paste it into FORMSPREE_ID below.
//
// Your real email never appears in this page or in the network request.
// Formspree stores it server-side and forwards each submission to you.
//
// Swap-out: if you prefer Web3Forms (also free, no signup beyond access
// key) or anything else, only the fetch URL / payload format changes.

const FORMSPREE_ID = "REPLACE_WITH_YOUR_FORM_ID"; // e.g. "xpzgkroa"

document.querySelectorAll("[data-form]").forEach((form) => {
    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        const status = form.querySelector("[data-status]");
        const submit = form.querySelector("button[type=submit]");
        const original = submit.textContent;

        // Honeypot — silent success for bots that fill the hidden field.
        if (form.elements["_gotcha"]?.value) {
            status.textContent = "Thanks — we'll be in touch.";
            status.className = "form-status ok";
            form.reset();
            return;
        }

        const payload = new FormData(form);
        submit.disabled = true;
        submit.textContent = "Sending…";
        status.textContent = "";
        status.className = "form-status";

        try {
            const response = await fetch(
                `https://formspree.io/f/${FORMSPREE_ID}`,
                {
                    method: "POST",
                    body: payload,
                    headers: { Accept: "application/json" },
                }
            );

            if (response.ok) {
                status.textContent = "Thanks — we'll be in touch.";
                status.className = "form-status ok";
                form.reset();
            } else {
                const data = await response.json().catch(() => ({}));
                status.textContent =
                    data?.errors?.[0]?.message ||
                    "Something went wrong. Please try again in a minute.";
                status.className = "form-status err";
            }
        } catch (err) {
            status.textContent =
                "Couldn't reach the server. Check your connection and try again.";
            status.className = "form-status err";
        } finally {
            submit.disabled = false;
            submit.textContent = original;
        }
    });
});
