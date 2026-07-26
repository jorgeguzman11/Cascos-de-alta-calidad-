-- =============================================================================
-- YELMO — esquema de Supabase
--
-- Idea central: `productos.costo_base` es privado. La tienda nunca lee la tabla
-- `productos`; lee la vista `productos_publicos`, que no incluye esa columna.
-- La RLS de `productos` no tiene ninguna policy de SELECT, así que ni con la
-- anon key en la mano se puede consultar la tabla directamente.
--
-- Ejecutar en el SQL Editor de Supabase, y después `seed.sql`.
-- =============================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------- productos --
create table if not exists public.productos (
  id               text primary key,
  sku              text not null,
  nombre           text not null,
  marca            text not null,
  familia          text not null,
  tipo             text not null,
  especificaciones jsonb not null default '{}'::jsonb,
  imagen           text,
  destacado        boolean not null default false,
  activo           boolean not null default true,

  -- PRIVADO. Nunca sale de esta tabla.
  costo_base       numeric(10, 2) not null check (costo_base >= 0),

  -- Precio de venta: se calcula en el build y se guarda ya redondeado a .99.
  -- Es columna generada para que no pueda quedar desincronizado del costo.
  --   precio_usd = ceil(costo_base * 1.35) + 0.99
  precio_usd       numeric(10, 2) generated always as
                     (ceil(costo_base * 1.35) + 0.99) stored,

  creado_en        timestamptz not null default now(),
  actualizado_en   timestamptz not null default now()
);

create index if not exists productos_marca_idx  on public.productos (marca);
create index if not exists productos_tipo_idx   on public.productos (tipo);
create index if not exists productos_activo_idx on public.productos (activo);

-- --------------------------------------------------------- vista pública ----
-- Sin costo_base. La vista pertenece a postgres y NO usa security_invoker, así
-- que puede leer `productos` aunque la RLS de la tabla bloquee a anon.
drop view if exists public.productos_publicos;
create view public.productos_publicos as
  select
    id, sku, nombre, marca, familia, tipo,
    especificaciones, imagen, destacado, precio_usd
  from public.productos
  where activo;

-- ------------------------------------------------------------------ pedidos --
create table if not exists public.pedidos (
  id                uuid primary key default gen_random_uuid(),
  cliente_nombre    text not null check (length(trim(cliente_nombre)) > 1),
  cliente_telefono  text not null check (length(trim(cliente_telefono)) > 5),
  cliente_direccion text,
  nota              text,
  envio_metodo      text not null check (envio_metodo in ('delivery', 'pickup', 'nacional')),
  envio_costo       numeric(10, 2) not null default 0 check (envio_costo >= 0),
  pago_metodo       text not null check (pago_metodo in ('usdt', 'transferencia')),
  subtotal          numeric(10, 2) not null check (subtotal >= 0),
  total             numeric(10, 2) not null check (total >= 0),
  estado            text not null default 'nuevo'
                      check (estado in ('nuevo', 'confirmado', 'pagado', 'enviado', 'entregado', 'cancelado')),
  creado_en         timestamptz not null default now()
);

create index if not exists pedidos_estado_idx on public.pedidos (estado, creado_en desc);

create table if not exists public.pedido_items (
  id              bigint generated always as identity primary key,
  pedido_id       uuid not null references public.pedidos (id) on delete cascade,
  producto_id     text references public.productos (id) on delete set null,
  sku             text not null,
  nombre          text not null,
  talla           text,
  cantidad        integer not null check (cantidad > 0),
  -- Precio de venta congelado al momento de la compra.
  precio_unitario numeric(10, 2) not null check (precio_unitario >= 0)
);

create index if not exists pedido_items_pedido_idx on public.pedido_items (pedido_id);

-- ---------------------------------------------------------------------- RLS --
alter table public.productos     enable row level security;
alter table public.pedidos       enable row level security;
alter table public.pedido_items  enable row level security;

-- `productos` queda sin policies a propósito: nadie con anon/authenticated
-- puede leerla ni escribirla. Sólo service_role, que salta la RLS.

-- El cliente puede crear su pedido, pero no leer los de nadie (tampoco el
-- propio: el comprobante se lo lleva por WhatsApp).
drop policy if exists "anon crea pedidos" on public.pedidos;
create policy "anon crea pedidos"
  on public.pedidos for insert
  to anon, authenticated
  with check (true);

drop policy if exists "anon crea items" on public.pedido_items;
create policy "anon crea items"
  on public.pedido_items for insert
  to anon, authenticated
  with check (true);

-- --------------------------------------------------------------- permisos ---
revoke all on public.productos    from anon, authenticated;
revoke all on public.pedidos      from anon, authenticated;
revoke all on public.pedido_items from anon, authenticated;

grant select on public.productos_publicos to anon, authenticated;
grant insert on public.pedidos            to anon, authenticated;
grant insert on public.pedido_items       to anon, authenticated;

-- ------------------------------------------------------------ actualizado ---
create or replace function public.tocar_actualizado_en()
returns trigger
language plpgsql
as $$
begin
  new.actualizado_en = now();
  return new;
end;
$$;

drop trigger if exists productos_actualizado_en on public.productos;
create trigger productos_actualizado_en
  before update on public.productos
  for each row execute function public.tocar_actualizado_en();

-- ----------------------------------------------------------------- reporte --
-- Vista de trabajo para el dueño. Sólo alcanzable con service_role.
create or replace view public.margenes as
  select
    p.id, p.sku, p.nombre, p.marca, p.tipo,
    p.costo_base,
    p.precio_usd,
    round(p.precio_usd - p.costo_base, 2)                     as margen_bruto,
    round((p.precio_usd - p.costo_base) / p.costo_base * 100, 1) as margen_pct
  from public.productos p
  order by margen_bruto desc;

revoke all on public.margenes from anon, authenticated;
