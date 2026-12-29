# تفعيل حساب حفظ التقدم الاختياري (Supabase)

> **مفعّل منذ 29 ديسمبر 2026**: وُضع رابط المشروع `https://tvcxlcpxrckixdmfmxxd.supabase.co` والمفتاح العام Publishable في ثابتي الموقع (النسخة الرئيسية والثابتة)، فصارت أزرار إنشاء الحساب والدخول في «أدواتي» مفعلة. يبقى الحساب اختياريًا لا يحجب شيئًا. الخطوات أدناه للمرجع وإعادة الإعداد عند الحاجة.

الحساب اختياري تمامًا: لا يحجب البنك ولا أدواتي ولا أي محتوى. من لا يسجل يعمل محليًا في جهازه كما الآن. الحساب فقط لحفظ التقدم وخريطة الأخطاء وبطاقات الاسترجاع ومزامنتها بين الهاتف والحاسوب.

## ما تفعله أنت (مرة واحدة، مجانًا ودون بطاقة)

1. ادخل https://supabase.com وأنشئ حسابًا، ثم مشروعًا جديدًا بالخطة المجانية (Free). اختر اسمًا مثل `dalil-dr` وكلمة سر لقاعدة البيانات واحفظها عندك.
2. في المشروع افتح **SQL Editor** والصق SQL أدناه كاملًا ثم نفذه (Run).
3. افتح **Project Settings ← API** وانسخ قيمتين فقط:
   - **Project URL** (مثل `https://xxxx.supabase.co`)
   - **anon public key** (المفتاح العام)
4. أرسل هاتين القيمتين فقط في المحادثة، فنضعهما في الموقع ونعيد النشر. المفتاح العام آمن للنشر مع سياسات RLS أدناه.

> تحذير: لا ترسل مفتاح **service_role** أبدًا، لا هنا ولا في أي مكان. هو مفتاح إداري كامل الصلاحية، ولا يحتاجه الموقع.

5. اختياري: في **Authentication ← Providers ← Email** يمكنك إيقاف تأكيد البريد (Confirm email) حتى يدخل الطالب فور إنشاء الحساب دون انتظار رسالة تأكيد.

## SQL: الجدول وسياسات الحماية

```sql
create table if not exists public.progress (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.progress enable row level security;

grant select, insert, update, delete on public.progress to authenticated;

create policy "progress_select_own"
  on public.progress for select
  using (auth.uid() = user_id);

create policy "progress_insert_own"
  on public.progress for insert
  with check (auth.uid() = user_id);

create policy "progress_update_own"
  on public.progress for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "progress_delete_own"
  on public.progress for delete
  using (auth.uid() = user_id);
```

بهذه السياسات كل مستخدم مسجل يقرأ ويكتب صفه هو فقط، ولا يرى تقدم غيره.

## ملاحظات

- الخطة المجانية تكفي: صف واحد صغير لكل طالب.
- مشروع Supabase المجاني قد يتوقف مؤقتًا بعد أسبوع من عدم النشاط؛ يكفي فتح لوحته والضغط على استئنافه، ولا تضيع البيانات.
- حتى قبل التفعيل، في الموقع تصدير التقدم ملفًا واستيراده كبديل فوري بلا حساب.
