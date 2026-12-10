-- Asset movement records are an append-only operational history.
revoke update, delete on table public.ogh_asset_movements from authenticated;
drop trigger if exists ogh_asset_movements_set_updated_at on public.ogh_asset_movements;