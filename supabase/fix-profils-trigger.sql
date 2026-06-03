-- Corrige l'erreur "Database error saving new user" à l'inscription.
-- Cause fréquente : le trigger sur auth.users n'a pas les droits d'insérer dans public.profils (RLS).
--
-- Exécuter dans Supabase → SQL Editor → Run

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profils (id, nom, prenom, filiere, niveau)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data->>'nom',
    NEW.raw_user_meta_data->>'prenom',
    NEW.raw_user_meta_data->>'filiere',
    NEW.raw_user_meta_data->>'niveau'
  );
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
