import { api } from "@/lib/api";

function normalizeMessage(data: unknown): string {
  return typeof data === "string" ? data : String(data ?? "");
}

export async function changeMyPassword(input: {
  currentPassword: string;
  newPassword: string;
}): Promise<string> {
  const response = await api.put<string>("/api/account/password", input, {
    responseType: "text",
  });
  return normalizeMessage(response.data);
}
