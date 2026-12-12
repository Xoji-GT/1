-- GT: "o'qildi" belgisi va ovozli xabarlar
-- Supabase → SQL Editor ga nusxalab, bir marta "Run" qiling. Takror ishga tushirsa ham zarar qilmaydi.
-- Hech qanday ma'lumot o'chirilmaydi.

-- 1) O'qildi belgisi: xabar qachon o'qilgani
alter table public.messages add column if not exists read_at timestamptz;

-- Chatni ochgan foydalanuvchi shu hamrohdan kelgan xabarlarni o'qilgan deb belgilaydi
create or replace function public.mark_read(p_from uuid)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare n integer;
begin
  update public.messages
     set read_at = now()
   where to_id = auth.uid()
     and from_id = p_from
     and read_at is null;
  get diagnostics n = row_count;
  return n;
end $$;

revoke all on function public.mark_read(uuid) from public;
grant execute on function public.mark_read(uuid) to authenticated;

-- 2) Ovozli xabarlar uchun fayl saqlash joyi (Storage bucket)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('voice', 'voice', true, 5242880, array['audio/webm','audio/ogg','audio/mp4','audio/mpeg','audio/aac','audio/wav'])
on conflict (id) do nothing;

-- Har kim faqat o'z papkasiga (voice/<user id>/...) yuklay oladi
drop policy if exists "voice: o'ziniki yuklanadi" on storage.objects;
create policy "voice: o'ziniki yuklanadi" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'voice' and (storage.foldername(name))[1] = auth.uid()::text);

-- Tinglash uchun o'qish ochiq (havola tasodifiy, faqat chatda ko'rinadi)
drop policy if exists "voice: o'qish" on storage.objects;
create policy "voice: o'qish" on storage.objects
  for select using (bucket_id = 'voice');

-- 3) Chatda rasm yuborish uchun joy (Storage bucket "photos")
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', true, 6291456, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

drop policy if exists "photos: o'ziniki yuklanadi" on storage.objects;
create policy "photos: o'ziniki yuklanadi" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "photos: o'qish" on storage.objects;
create policy "photos: o'qish" on storage.objects
  for select using (bucket_id = 'photos');
