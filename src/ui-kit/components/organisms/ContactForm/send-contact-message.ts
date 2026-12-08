import type { ContactMessage } from "@/entities/contact/contact";

const WEB3FORMS_ACCESS_KEY = process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY;

/** Sends the message through Web3Forms; false when it did not go through. */
export async function sendContactMessage(
  message: ContactMessage,
): Promise<boolean> {
  if (!WEB3FORMS_ACCESS_KEY) {
    console.error(
      "NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY is not set — contact form cannot submit.",
    );
    return false;
  }
  try {
    const response = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        access_key: WEB3FORMS_ACCESS_KEY,
        subject: `[Contact Yeeso] ${message.subject}`,
        from_name: `${message.firstName} ${message.lastName}`,
        email: message.email,
        message: message.message,
      }),
    });
    const result: { success?: boolean } = await response.json();
    return result.success === true;
  } catch (error) {
    console.error("Contact form submission failed", error);
    return false;
  }
}
