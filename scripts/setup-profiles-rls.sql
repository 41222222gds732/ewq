-- Настройки RLS для таблицы profiles
-- Запустите этот скрипт в Supabase SQL Editor или через CLI с service_role ключом.

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Select own profile" ON public.profiles;
CREATE POLICY "Select own profile" ON public.profiles
  FOR SELECT
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "Insert own profile" ON public.profiles;
CREATE POLICY "Insert own profile" ON public.profiles
  FOR INSERT
  WITH CHECK (
    auth.uid() = id AND
    is_admin = false
  );

DROP POLICY IF EXISTS "Update own profile" ON public.profiles;
CREATE POLICY "Update own profile" ON public.profiles
  FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (
    auth.uid() = id AND
    (
      EXISTS (
        SELECT 1 FROM public.profiles p
        WHERE p.id = auth.uid() AND p.is_admin = true
      )
      OR (
        is_admin = false AND
        level = (
          SELECT p.level FROM public.profiles p
          WHERE p.id = auth.uid()
        ) AND
        balance = (
          SELECT p.balance FROM public.profiles p
          WHERE p.id = auth.uid()
        )
      )
    )
  );

DROP POLICY IF EXISTS "Delete own profile" ON public.profiles;
CREATE POLICY "Delete own profile" ON public.profiles
  FOR DELETE
  USING (auth.uid() = id);

-- Эта политика запрещает обычным пользователям обновлять поле is_admin на true.
-- Админ может сохранить свой статус admin только если он уже является админом.
-- Если нужна дополнительная защита по level/balance, можно добавить условия в INSERT/UPDATE.
