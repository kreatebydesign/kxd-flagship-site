export function normalizeStrategicSigningRecipient(input: {
  recipientName: string;
  recipientEmail: string;
}): { recipientName: string; recipientEmail: string } {
  const recipientName = input.recipientName.trim();
  const recipientEmail = input.recipientEmail.trim().toLowerCase();
  if (!recipientName) {
    throw new Error("Recipient legal name is required.");
  }
  if (!recipientEmail || !recipientEmail.includes("@")) {
    throw new Error("A valid recipient email is required.");
  }
  const isProduction =
    process.env.VERCEL_ENV === "production" || process.env.NODE_ENV === "production";
  if (isProduction && recipientEmail.endsWith("@qa.invalid")) {
    throw new Error("QA recipient addresses are not allowed in production.");
  }
  return { recipientName, recipientEmail };
}