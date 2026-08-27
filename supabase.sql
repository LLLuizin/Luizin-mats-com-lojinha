-- MATS LUIZIN — SUPABASE
-- Execute TODO este arquivo no SQL Editor do Supabase.
-- Este banco guarda recorde, total de acertos, Luizin Coins e XP da conta.
-- O nível da PARTIDA não é persistido: toda nova partida começa no nível 1.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  best_streak integer not null default 0,
  total_correct integer not null default 0,
  current_level integer not null default 1,
  luizin_coins bigint not null default 0,
  xp bigint not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.profiles add column if not exists luizin_coins bigint not null default 0;
alter table public.profiles add column if not exists xp bigint not null default 0;

create table if not exists public.user_pets (
  user_id uuid not null references auth.users(id) on delete cascade,
  pet_id text not null,
  active boolean not null default false,
  purchased_at timestamptz not null default now(),
  primary key (user_id, pet_id),
  constraint user_pets_pet_id_check check (pet_id in ('robson','zuki','pico','bambu','amy'))
);

alter table public.profiles enable row level security;
alter table public.user_pets enable row level security;

grant select, insert, update on public.profiles to authenticated;
grant select on public.user_pets to authenticated;

drop policy if exists "profiles_select_own" on public.profiles;
drop policy if exists "profiles_insert_own" on public.profiles;
drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_select_own" on public.profiles for select to authenticated using (auth.uid() = id);
create policy "profiles_insert_own" on public.profiles for insert to authenticated with check (auth.uid() = id);
create policy "profiles_update_own" on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "user_pets_select_own" on public.user_pets;
create policy "user_pets_select_own" on public.user_pets for select to authenticated using (auth.uid() = user_id);

-- Cria o perfil automaticamente quando um usuário é cadastrado.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id,email,best_streak,total_correct,current_level,luizin_coins,xp,updated_at)
  values (new.id,new.email,0,0,1,0,0,now())
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();

-- Compra segura: o navegador nunca escolhe o preço.
create or replace function public.purchase_pet(p_pet_id text)
returns public.profiles
language plpgsql
security definer
set search_path = public
as $$
declare
  v_price bigint;
  v_profile public.profiles;
begin
  if p_pet_id = 'robson' then v_price := 40000;
  elsif p_pet_id = 'zuki' then v_price := 90000;
  elsif p_pet_id = 'pico' then v_price := 180000;
  elsif p_pet_id = 'bambu' then v_price := 450000;
  elsif p_pet_id = 'amy' then v_price := 1000000;
  else raise exception 'PET_INVALID';
  end if;

  select * into v_profile from public.profiles where id = auth.uid() for update;
  if not found then raise exception 'PROFILE_NOT_FOUND'; end if;
  if v_profile.luizin_coins < v_price then raise exception 'INSUFFICIENT_COINS'; end if;
  if exists(select 1 from public.user_pets where user_id=auth.uid() and pet_id=p_pet_id) then raise exception 'PET_ALREADY_OWNED'; end if;

  update public.profiles set luizin_coins=luizin_coins-v_price,updated_at=now() where id=auth.uid() returning * into v_profile;
  insert into public.user_pets(user_id,pet_id,active) values(auth.uid(),p_pet_id,false);
  return v_profile;
end;
$$;

grant execute on function public.purchase_pet(text) to authenticated;

-- Ativa um único pet por conta.
create or replace function public.activate_pet(p_pet_id text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists(select 1 from public.user_pets where user_id=auth.uid() and pet_id=p_pet_id) then raise exception 'PET_NOT_OWNED'; end if;
  update public.user_pets set active=false where user_id=auth.uid();
  update public.user_pets set active=true where user_id=auth.uid() and pet_id=p_pet_id;
end;
$$;

grant execute on function public.activate_pet(text) to authenticated;

-- Finaliza uma partida. O valor da recompensa é calculado no banco a partir dos acertos,
-- evitando que o cliente envie livremente uma quantidade de coins.
create or replace function public.finish_game(p_correct_count integer)
returns public.profiles
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count integer := greatest(0, least(coalesce(p_correct_count,0), 100));
  v_coins bigint := 0;
  i integer;
  v_profile public.profiles;
begin
  for i in 1..v_count loop
    v_coins := v_coins + case least(i,10)
      when 1 then 100 when 2 then 200 when 3 then 350 when 4 then 500 when 5 then 750
      when 6 then 1000 when 7 then 1300 when 8 then 1650 when 9 then 2100 else 2500 end;
  end loop;
  update public.profiles set luizin_coins=luizin_coins+v_coins,updated_at=now() where id=auth.uid() returning * into v_profile;
  return v_profile;
end;
$$;

grant execute on function public.finish_game(integer) to authenticated;

-- Corrige registros antigos, sem apagar o saldo/XP que já exista.
update public.profiles
set best_streak=greatest(coalesce(best_streak,0),0),
    total_correct=greatest(coalesce(total_correct,0),0),
    luizin_coins=greatest(coalesce(luizin_coins,0),0),
    xp=greatest(coalesce(xp,0),0),
    current_level=1,
    updated_at=now();
