-- Sample bureau for Manazil.
-- Create the auth users first (`npm run seed` with the service role key),
-- then run this file in the Supabase SQL editor. profiles.id references auth.users.

insert into public.profiles (id, full_name, role) values
  ('11111111-1111-4111-8111-111111111111', 'Layla Hassan', 'agent'),
  ('22222222-2222-4222-8222-222222222222', 'Omar Al-Mutairi', 'agent'),
  ('33333333-3333-4333-8333-333333333333', 'Noura Al-Sabah', 'admin')
on conflict (id) do update
  set full_name = excluded.full_name,
      role = excluded.role;

insert into public.properties (
  id, agent_id, publication, purpose, property_type, governorate, city,
  bedrooms, baths, area_sqm, price_kwd, title_en, title_ar,
  description_en, description_ar, image_path
) values
  (
    '10000000-0000-4000-8000-000000000001',
    '11111111-1111-4111-8111-111111111111',
    'published', 'rent', 'apartment', 'hawalli', 'salmiya',
    2, 2, 118, 450.000,
    'Sea-facing apartment on Salem Al-Mubarak',
    'شقة مطلة على البحر في شارع سالم المبارك',
    'A second-floor apartment one street back from Salmiya beach. The living room faces the Gulf, the kitchen was refitted in 2024, and the building has covered parking.',
    'شقة في الدور الثاني، على بعد شارع واحد من شاطئ السالمية. غرفة المعيشة تطل على الخليج، والمطبخ جُدّد في 2024، وفي المبنى موقف مغطى.',
    '/listings/salmiya.jpg'
  ),
  (
    '10000000-0000-4000-8000-000000000002',
    '22222222-2222-4222-8222-222222222222',
    'published', 'sale', 'villa', 'hawalli', 'bayan',
    5, 6, 640, 285000.000,
    'Corner villa on a quiet Bayan block',
    'فيلا زاوية في مربع هادئ ببيان',
    'A 1989 villa rebuilt in 2019, with a diwaniya, a maid''s room, and a garden that opens to two streets. The plot is 750 square metres.',
    'فيلا من 1989 أُعيد بناؤها في 2019، وفيها ديوانية وغرفة عاملة وحديقة تفتح على شارعين. مساحة القسيمة 750 متراً مربعاً.',
    '/listings/bayan.jpg'
  ),
  (
    '10000000-0000-4000-8000-000000000003',
    '11111111-1111-4111-8111-111111111111',
    'published', 'sale', 'office', 'capital', 'kuwait-city',
    0, 2, 210, 175000.000,
    'Fitted office off Fahad Al-Salem Street',
    'مكتب مجهّز قرب شارع فهد السالم',
    'An open floor with four meeting rooms and a reception, in a tower with weekend security. Suitable for a professional practice that needs a Capital address.',
    'طابق مفتوح فيه أربع غرف اجتماعات واستقبال، في برج بحراسة نهاية الأسبوع. يناسب مكتباً مهنياً يحتاج عنواناً في العاصمة.',
    '/listings/office.jpg'
  ),
  (
    '10000000-0000-4000-8000-000000000004',
    '22222222-2222-4222-8222-222222222222',
    'published', 'sale', 'apartment', 'capital', 'sharq',
    3, 3, 186, 145000.000,
    'High floor in a Sharq seafront tower',
    'دور مرتفع في برج على واجهة شرق',
    'Three bedrooms, a maid''s room, and a balcony looking toward the dhow harbour. The building was finished in 2021 and the service charge is paid through June.',
    'ثلاث غرف نوم وغرفة عاملة وشرفة نحو ميناء المراكب. اكتمل المبنى في 2021 ورسوم الخدمات مدفوعة حتى يونيو.',
    '/listings/sharq.jpg'
  ),
  (
    '10000000-0000-4000-8000-000000000005',
    '11111111-1111-4111-8111-111111111111',
    'published', 'rent', 'apartment', 'ahmadi', 'fahaheel',
    1, 1, 68, 280.000,
    'One-bedroom walk-up near Fahaheel souq',
    'شقة غرفة واحدة قرب سوق الفحيحيل',
    'A compact first-floor flat, five minutes on foot from the fish market. The annual contract includes a split air conditioner that was replaced last summer.',
    'شقة صغيرة في الدور الأول، على خمس دقائق مشياً من سوق السمك. العقد السنوي يشمل مكيفاً منفصلاً استُبدل الصيف الماضي.',
    '/listings/fahaheel.jpg'
  ),
  (
    '10000000-0000-4000-8000-000000000006',
    '22222222-2222-4222-8222-222222222222',
    'published', 'sale', 'land', 'mubarak', 'sabah-al-salem',
    0, 0, 400, 92000.000,
    'Residential plot in Sabah Al-Salem',
    'قسيمة سكنية في صباح السالم',
    'A 400 square metre residential plot on a paved street, with electricity and water at the boundary. Building permit drawings are not included.',
    'قسيمة سكنية مساحتها 400 متر مربع على شارع مسفلت، والكهرباء والماء عند الحد. مخططات رخصة البناء غير مشمولة.',
    '/listings/land.jpg'
  ),
  (
    '10000000-0000-4000-8000-000000000007',
    '11111111-1111-4111-8111-111111111111',
    'published', 'rent', 'villa', 'hawalli', 'jabriya',
    4, 5, 480, 1200.000,
    'Family villa behind Jabriya co-op',
    'فيلا عائلية خلف جمعية الجابرية',
    'Four bedrooms upstairs, a ground-floor diwaniya, and a shaded yard. The lease is two years, paid quarterly, and the kitchen appliances stay.',
    'أربع غرف في الدور العلوي وديوانية أرضية وفناء مظلل. العقد سنتان، والدفع ربع سنوي، وأجهزة المطبخ تبقى.',
    '/listings/jabriya.jpg'
  ),
  (
    '10000000-0000-4000-8000-000000000008',
    '22222222-2222-4222-8222-222222222222',
    'published', 'sale', 'apartment', 'ahmadi', 'mangaf',
    2, 2, 132, 89000.000,
    'Mangaf apartment with a closed balcony',
    'شقة في المنقف بشرفة مغلقة',
    'A 2016 apartment near the coastal road. Both bedrooms take the evening light, and there is a storage cage in the basement.',
    'شقة من 2016 قرب الطريق الساحلي. غرفتا النوم تأخذان ضوء المساء، وفي القبو قفص تخزين.',
    '/listings/mangaf.jpg'
  ),
  (
    '10000000-0000-4000-8000-000000000009',
    '11111111-1111-4111-8111-111111111111',
    'published', 'rent', 'apartment', 'capital', 'dasman',
    3, 2, 164, 650.000,
    'Dasman apartment above a quiet side street',
    'شقة في دسمان فوق شارع جانبي هادئ',
    'Three bedrooms in a low building, with a reserved parking bay and a balcony large enough for a table. Available from the first of next month.',
    'ثلاث غرف في مبنى منخفض، مع موقف مخصص وشرفة تتسع لطاولة. متاحة من أول الشهر القادم.',
    '/listings/dasman.jpg'
  ),
  (
    '10000000-0000-4000-8000-00000000000a',
    '22222222-2222-4222-8222-222222222222',
    'published', 'sale', 'villa', 'jahra', 'jahra',
    6, 7, 820, 210000.000,
    'Large villa on the Jahra farms road',
    'فيلا واسعة على طريق مزارع الجهراء',
    'Six bedrooms, two reception halls, and a yard used as a garden. The house sits on a 1000 square metre plot with a separate side entrance.',
    'ست غرف وصالتان وفناء يُستخدم حديقة. البيت على قسيمة مساحتها 1000 متر مربع بمدخل جانبي مستقل.',
    '/listings/jahra.jpg'
  ),
  (
    '10000000-0000-4000-8000-00000000000b',
    '11111111-1111-4111-8111-111111111111',
    'draft', 'sale', 'apartment', 'farwaniya', 'khaitan',
    2, 1, 104, 72000.000,
    'Khaitan apartment, photos still pending',
    'شقة في خيطان، الصور لم تكتمل',
    'A draft listing. The owner has agreed a price, and the floor plan is attached in the agent''s notes. It stays hidden until an admin or Layla publishes it.',
    'إعلان مسودة. وافق المالك على السعر، ومخطط الشقة في ملاحظات الوكيلة. يبقى مخفياً حتى تنشره ليلى أو الإدارة.',
    '/listings/khaitan.jpg'
  )
on conflict (id) do nothing;

insert into public.leads (
  id, property_id, agent_id, name, email, phone, message, status, created_at
) values (
  '40000000-0000-4000-8000-000000000001',
  '10000000-0000-4000-8000-000000000001',
  '11111111-1111-4111-8111-111111111111',
  'Hana Al-Kandari',
  'hana@example.com',
  '+965 5000 0000',
  'I can view the Salmiya apartment on Thursday evening.',
  'new',
  '2026-11-28T14:30:00Z'
)
on conflict (id) do nothing;
