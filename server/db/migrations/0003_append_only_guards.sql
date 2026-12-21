CREATE OR REPLACE FUNCTION public.prevent_append_only_mutation()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  RAISE EXCEPTION 'Table % is append-only; % is not allowed.', TG_TABLE_NAME, TG_OP;
  RETURN NULL;
END;
$$;--> statement-breakpoint

CREATE TRIGGER ledger_entries_append_only
  BEFORE UPDATE OR DELETE ON ledger_entries
  FOR EACH ROW EXECUTE FUNCTION public.prevent_append_only_mutation();--> statement-breakpoint

CREATE TRIGGER review_log_append_only
  BEFORE UPDATE OR DELETE ON review_log
  FOR EACH ROW EXECUTE FUNCTION public.prevent_append_only_mutation();--> statement-breakpoint

CREATE TRIGGER bids_append_only
  BEFORE UPDATE OR DELETE ON bids
  FOR EACH ROW EXECUTE FUNCTION public.prevent_append_only_mutation();