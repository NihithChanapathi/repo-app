-- Throw away any password that was set before the email address was confirmed.
--
-- Anyone can sign up with someone else's address and a password of their own choosing. If the real
-- owner then opens the confirmation email, Supabase marks the address as confirmed and that first
-- password starts working, which would let a stranger in as a student at that campus.
-- Confirming an email proves who controls the inbox, not who chose the password. So the password is
-- cleared at that moment, and the app asks the owner to set one (/update-password?welcome=1).

create or replace function public.clear_unproven_password()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.encrypted_password := '';
  return new;
end $$;

-- Only the trigger needs this function.
revoke execute on function public.clear_unproven_password() from public, anon, authenticated;

create trigger on_auth_user_confirmed
  before update on auth.users
  for each row
  when (old.email_confirmed_at is null and new.email_confirmed_at is not null)
  execute function public.clear_unproven_password();
