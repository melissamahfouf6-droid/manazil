import { createClient } from "@supabase/supabase-js";

const people = [
  {
    id: "11111111-1111-4111-8111-111111111111",
    name: "Layla Hassan",
    email: "layla.hassan@manazil.demo",
    role: "agent",
  },
  {
    id: "22222222-2222-4222-8222-222222222222",
    name: "Omar Al-Mutairi",
    email: "omar.mutairi@manazil.demo",
    role: "agent",
  },
  {
    id: "33333333-3333-4333-8333-333333333333",
    name: "Noura Al-Sabah",
    email: "noura.alsabah@manazil.demo",
    role: "admin",
  },
];

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.log(
    "No Supabase service role in the environment. The app is using the built-in bilingual catalog. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY, apply supabase/migrations, then run this script again.",
  );
  process.exit(0);
}

const supabase = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const password = process.env.DEMO_USER_PASSWORD ?? "manazil-demo-password";

for (const person of people) {
  const { data: existing, error: lookupError } =
    await supabase.auth.admin.getUserById(person.id);
  if (lookupError && !/not found/i.test(lookupError.message)) {
    console.error(lookupError.message);
    process.exit(1);
  }
  if (!existing?.user) {
    const { error } = await supabase.auth.admin.createUser({
      id: person.id,
      email: person.email,
      password,
      email_confirm: true,
      user_metadata: { full_name: person.name },
    });
    if (error) {
      console.error(error.message);
      process.exit(1);
    }
    console.log(`created ${person.email}`);
  } else {
    console.log(`kept ${person.email}`);
  }

  const { error: profileError } = await supabase.from("profiles").upsert({
    id: person.id,
    full_name: person.name,
    role: person.role,
  });
  if (profileError) {
    console.error(profileError.message);
    process.exit(1);
  }
}

console.log(
  "Profiles are ready. Run supabase/seed.sql in the SQL editor to load the bilingual listings and the sample inquiry.",
);
