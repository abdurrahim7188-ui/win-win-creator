import { createFileRoute, redirect } from "@tanstack/react-router";
import { getFirstCardSerial } from "@/lib/cards";

export const Route = createFileRoute("/claim-preview")({
  beforeLoad: async () => {
    try {
      const serial = await getFirstCardSerial();
      if (!serial) throw redirect({ to: "/generate" });
      throw redirect({ to: "/claim/$serial", params: { serial } });
    } catch (err) {
      // Re-throw redirects, swallow Supabase/network errors and fall back to /generate.
      if (err instanceof Error && (err as { href?: string }).href) throw err;
      if (typeof err === "object" && err !== null && "_isRedirect" in err) throw err;
      throw redirect({ to: "/generate" });
    }
  },
  component: () => null,
});
