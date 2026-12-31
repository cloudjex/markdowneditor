export function getActiveGroupId(idToken: string): string | null {
  const encodedPayload = idToken.split(".")[1];
  if (!encodedPayload) {
    return null;
  }

  try {
    // decode the base64url payload for display; this does not verify the token.
    const base64Payload = encodedPayload
      .replace(/-/g, "+")
      .replace(/_/g, "/")
      .padEnd(Math.ceil(encodedPayload.length / 4) * 4, "=");
    const binaryPayload = window.atob(base64Payload);
    const payloadBytes = Uint8Array.from(binaryPayload, (char) => char.charCodeAt(0));
    const claims: unknown = JSON.parse(new TextDecoder().decode(payloadBytes));

    if (
      typeof claims === "object" &&
      claims !== null &&
      "group_id" in claims &&
      typeof claims.group_id === "string"
    ) {
      return claims.group_id;
    }
  } catch (error) {
    console.error("failed to read active group from id token", error);
  }

  return null;
}
