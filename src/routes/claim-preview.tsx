import { createFileRoute, redirect } from "@tanstack/react-router";
import { getFirstCardSerial } from "@/lib/cards";

export const Route = createFileRoute("/claim-preview")({
  beforeLoad: async () => {
    const serial = await getFirstCardSerial();
    if (!serial) throw redirect({ to: "/generate" });
    throw redirect({ to: "/claim/$serial", params: { serial } });
  },
  component: () => null,
});
