import { writeFileSync } from "node:fs";
import { startFakeSupabase } from "@/lib/auth/fake-supabase";
import { startTestPostgres } from "@/lib/db/test-postgres";
async function main() {
  const supabase = await startFakeSupabase(5999);
  await startTestPostgres(5998);
  setInterval(() => writeFileSync(process.argv[2], JSON.stringify(supabase.mail, null, 1)), 300);
}
void main();
