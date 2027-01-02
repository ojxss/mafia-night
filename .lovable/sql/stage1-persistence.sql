CREATE TABLE public.mafia_test_identities(user_id uuid PRIMARY KEY);
GRANT ALL ON public.mafia_test_identities TO service_role;
REVOKE ALL ON public.mafia_test_identities FROM anon,authenticated;
ALTER TABLE public.mafia_test_identities ENABLE ROW LEVEL SECURITY;
CREATE TABLE public.profiles(user_id uuid PRIMARY KEY, nickname text NOT NULL DEFAULT 'Player', avatar integer NOT NULL DEFAULT 7, language text NOT NULL DEFAULT 'ar' CHECK(language IN ('ar','en')));
GRANT SELECT ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY profile_own_read ON public.profiles FOR SELECT TO authenticated USING(user_id=(select auth.uid()));
CREATE TABLE public.mafia_matches(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),room_id uuid NOT NULL REFERENCES public.rooms(id),is_test boolean NOT NULL DEFAULT false,status text NOT NULL DEFAULT 'playing' CHECK(status IN ('playing','completed')),winner text,started_at timestamptz NOT NULL DEFAULT now(),completed_at timestamptz);
CREATE INDEX mafia_matches_room_idx ON public.mafia_matches(room_id);
GRANT SELECT ON public.mafia_matches TO authenticated;
GRANT ALL ON public.mafia_matches TO service_role;
ALTER TABLE public.mafia_matches ENABLE ROW LEVEL SECURITY;
CREATE TABLE public.mafia_participants(match_id uuid NOT NULL REFERENCES public.mafia_matches(id),user_id uuid NOT NULL,role text NOT NULL,PRIMARY KEY(match_id,user_id));
CREATE INDEX mafia_participants_user_idx ON public.mafia_participants(user_id,match_id);
GRANT ALL ON public.mafia_participants TO service_role;
REVOKE ALL ON public.mafia_participants FROM anon,authenticated;
ALTER TABLE public.mafia_participants ENABLE ROW LEVEL SECURITY;
CREATE TABLE public.mafia_results(match_id uuid NOT NULL REFERENCES public.mafia_matches(id),user_id uuid NOT NULL,outcome text NOT NULL CHECK(outcome IN ('win','loss')),points integer DEFAULT NULL CHECK(points IS NULL),is_test boolean NOT NULL,PRIMARY KEY(match_id,user_id));
COMMENT ON COLUMN public.mafia_results.points IS 'Scoring values await separate owner approval; no numerical awards are implemented.';
CREATE INDEX mafia_results_user_idx ON public.mafia_results(user_id,match_id);
GRANT SELECT ON public.mafia_results TO authenticated;
GRANT ALL ON public.mafia_results TO service_role;
ALTER TABLE public.mafia_results ENABLE ROW LEVEL SECURITY;
CREATE POLICY result_own_read ON public.mafia_results FOR SELECT TO authenticated USING(user_id=(select auth.uid()));
CREATE POLICY match_own_read ON public.mafia_matches FOR SELECT TO authenticated USING(id IN (SELECT match_id FROM public.mafia_results WHERE user_id=(select auth.uid())));
ALTER TABLE public.rooms ADD COLUMN is_test boolean NOT NULL DEFAULT false;
ALTER TABLE public.rooms ADD COLUMN current_match_id uuid REFERENCES public.mafia_matches(id);
CREATE INDEX rooms_match_idx ON public.rooms(current_match_id);
ALTER TABLE public.rooms ALTER COLUMN code SET DEFAULT upper(replace(gen_random_uuid()::text,'-',''));
ALTER POLICY rooms_read ON public.rooms USING(id IN (SELECT public.my_room_ids()) OR (visibility='public' AND phase='lobby' AND NOT is_test));

CREATE FUNCTION public.mafia_profile(args jsonb DEFAULT '{}'::jsonb) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE uid uuid:=auth.uid(); p public.profiles; nick text; av int; lang text; BEGIN
IF uid IS NULL THEN RAISE EXCEPTION 'AUTH_REQUIRED'; END IF;
SELECT * INTO p FROM public.profiles WHERE user_id=uid;
nick:=coalesce(args->>'nickname',p.nickname,nullif(auth.jwt()->'user_metadata'->>'nickname',''),'Player');
av:=coalesce((args->>'avatar')::int,p.avatar,7); lang:=coalesce(args->>'language',p.language,'ar');
IF char_length(trim(nick)) NOT BETWEEN 2 AND 24 OR av NOT BETWEEN 0 AND 9 OR lang NOT IN ('ar','en') THEN RAISE EXCEPTION 'INVALID_PROFILE'; END IF;
INSERT INTO public.profiles(user_id,nickname,avatar,language) VALUES(uid,trim(nick),av,lang) ON CONFLICT(user_id) DO UPDATE SET nickname=excluded.nickname,avatar=excluded.avatar,language=excluded.language RETURNING * INTO p;
RETURN jsonb_build_object('profile',to_jsonb(p),'statistics',(SELECT jsonb_build_object('total_matches',count(*),'wins',count(*) FILTER(WHERE outcome='win'),'losses',count(*) FILTER(WHERE outcome='loss'),'points',NULL) FROM public.mafia_results WHERE user_id=uid),'history',coalesce((SELECT jsonb_agg(to_jsonb(x)) FROM (SELECT r.match_id,r.outcome,r.points,m.completed_at FROM public.mafia_results r JOIN public.mafia_matches m ON m.id=r.match_id WHERE r.user_id=uid ORDER BY m.completed_at DESC,r.match_id DESC LIMIT 10) x),'[]'::jsonb)); END $$;
REVOKE ALL ON FUNCTION public.mafia_profile(jsonb) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.mafia_profile(jsonb) TO authenticated,service_role;

CREATE FUNCTION public.mafia_begin_match(rid uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE r public.rooms; mid uuid; BEGIN SELECT * INTO r FROM public.rooms WHERE id=rid FOR UPDATE;
IF r.phase<>'lobby' THEN RAISE EXCEPTION 'NOT_ALLOWED'; END IF;
IF EXISTS(SELECT 1 FROM public.room_players p WHERE p.room_id=rid AND (EXISTS(SELECT 1 FROM public.mafia_test_identities t WHERE t.user_id=p.user_id)) IS DISTINCT FROM r.is_test) THEN RAISE EXCEPTION 'TEST_ISOLATION'; END IF;
INSERT INTO public.mafia_matches(room_id,is_test) VALUES(rid,r.is_test) RETURNING id INTO mid;
INSERT INTO public.mafia_participants(match_id,user_id,role) SELECT mid,p.user_id,g.role FROM public.room_players p JOIN public.game_roles g ON g.room_id=p.room_id AND g.user_id=p.user_id WHERE p.room_id=rid AND NOT p.spectator;
UPDATE public.rooms SET current_match_id=mid WHERE id=rid; END $$;
REVOKE ALL ON FUNCTION public.mafia_begin_match(uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.mafia_begin_match(uuid) TO service_role;

CREATE FUNCTION public.mafia_record_result(rid uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE r public.rooms; m public.mafia_matches; BEGIN
SELECT * INTO r FROM public.rooms WHERE id=rid FOR UPDATE;
IF r.phase<>'finished' OR r.winner IS NULL OR r.current_match_id IS NULL THEN RETURN; END IF;
SELECT * INTO m FROM public.mafia_matches WHERE id=r.current_match_id FOR UPDATE;
IF m.status='completed' THEN RETURN; END IF;
IF m.room_id IS DISTINCT FROM rid OR m.is_test IS DISTINCT FROM r.is_test THEN RAISE EXCEPTION 'TEST_ISOLATION'; END IF;
IF EXISTS(SELECT 1 FROM public.mafia_participants p WHERE p.match_id=m.id AND (EXISTS(SELECT 1 FROM public.mafia_test_identities t WHERE t.user_id=p.user_id)) IS DISTINCT FROM m.is_test) THEN RAISE EXCEPTION 'TEST_ISOLATION'; END IF;
INSERT INTO public.mafia_results(match_id,user_id,outcome,is_test) SELECT m.id,p.user_id,CASE WHEN (p.role='survivor' AND EXISTS(SELECT 1 FROM public.room_players rp WHERE rp.room_id=rid AND rp.user_id=p.user_id AND rp.alive)) OR (r.winner='jester' AND p.role='jester' AND EXISTS(SELECT 1 FROM public.game_votes v WHERE v.room_id=rid AND v.round=r.round AND v.target_id=p.user_id) AND EXISTS(SELECT 1 FROM public.room_players rp WHERE rp.room_id=rid AND rp.user_id=p.user_id AND NOT rp.alive)) OR (r.winner='mafia' AND p.role IN ('boss','deceiver')) OR (r.winner='town' AND p.role NOT IN ('boss','deceiver','jester','survivor')) THEN 'win' ELSE 'loss' END,m.is_test FROM public.mafia_participants p WHERE p.match_id=m.id ON CONFLICT(match_id,user_id) DO NOTHING;
UPDATE public.mafia_matches SET status='completed',winner=r.winner,completed_at=now() WHERE id=m.id; END $$;
REVOKE ALL ON FUNCTION public.mafia_record_result(uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.mafia_record_result(uuid) TO service_role;

DO $change$
DECLARE def text; before text; BEGIN
SELECT pg_get_functiondef('public.mafia_command(text,uuid,jsonb)'::regprocedure) INTO def;
before:=def;
def:=replace(def,'IF n>=8 THEN deck:=array_append(deck,''deceiver''); END IF; IF n>=11 THEN deck:=array_append(deck,''bodyguard''); END IF;','IF n>=8 THEN deck:=array_append(deck,''boss''); END IF;');
IF def=before THEN RAISE EXCEPTION 'Distribution source mismatch'; END IF;
before:=def;
def:=replace(def,'UPDATE public.rooms SET phase=''roles'',round=1','PERFORM public.mafia_begin_match(rid); UPDATE public.rooms SET phase=''roles'',round=1');
IF def=before THEN RAISE EXCEPTION 'Start source mismatch'; END IF;
before:=def;
def:=replace(def,'rid:=r.id; INSERT INTO public.room_players','rid:=r.id; UPDATE public.rooms SET is_test=EXISTS(SELECT 1 FROM public.mafia_test_identities WHERE user_id=uid),visibility=CASE WHEN EXISTS(SELECT 1 FROM public.mafia_test_identities WHERE user_id=uid) THEN ''private'' ELSE visibility END WHERE id=rid; INSERT INTO public.room_players');
IF def=before THEN RAISE EXCEPTION 'Create source mismatch'; END IF;
before:=def;
def:=replace(def,'IF op=''join'' THEN IF EXISTS','IF op=''join'' THEN IF r.is_test IS DISTINCT FROM EXISTS(SELECT 1 FROM public.mafia_test_identities WHERE user_id=uid) THEN RAISE EXCEPTION ''TEST_ISOLATION''; END IF; IF EXISTS');
IF def=before THEN RAISE EXCEPTION 'Join source mismatch'; END IF;
EXECUTE def;
SELECT pg_get_functiondef('public.advance_mafia(uuid)'::regprocedure) INTO def;
before:=def;
def:=replace(def,'rid; RETURN; END IF; END IF;','rid; PERFORM public.mafia_record_result(rid); RETURN; END IF; END IF;');
IF def=before THEN RAISE EXCEPTION 'Finish source mismatch'; END IF;
EXECUTE def; END $change$;

CREATE OR REPLACE FUNCTION public.mafia_snapshot(rid uuid) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE uid uuid:=auth.uid(); r public.rooms; p public.room_players; channel_name text; BEGIN
SELECT * INTO p FROM public.room_players WHERE room_id=rid AND user_id=uid;
IF uid IS NULL OR p.user_id IS NULL THEN RAISE EXCEPTION 'NOT_MEMBER'; END IF;
SELECT * INTO r FROM public.rooms WHERE id=rid;
channel_name:=CASE WHEN p.spectator THEN 'spectator' WHEN NOT p.alive THEN 'ghost' ELSE 'living' END;
RETURN jsonb_build_object('room',to_jsonb(r),'players',coalesce((SELECT jsonb_agg(to_jsonb(x) ORDER BY joined_at) FROM public.room_players x WHERE room_id=rid),'[]'::jsonb),'role',CASE WHEN NOT p.spectator THEN (SELECT to_jsonb(x) FROM public.game_roles x WHERE room_id=rid AND user_id=uid) ELSE NULL END,'action',CASE WHEN NOT p.spectator THEN (SELECT to_jsonb(x) FROM public.game_actions x WHERE room_id=rid AND round=r.round AND user_id=uid) ELSE NULL END,'vote',(SELECT target_id FROM public.game_votes WHERE room_id=rid AND round=r.round AND user_id=uid),'votes',CASE WHEN r.voting='public' THEN coalesce((SELECT jsonb_agg(jsonb_build_object('user_id',user_id,'target_id',target_id)) FROM public.game_votes WHERE room_id=rid AND round=r.round),'[]'::jsonb) ELSE '[]'::jsonb END,'vote_totals',CASE WHEN r.voting='public' OR r.phase IN ('results','finished') THEN coalesce((SELECT jsonb_agg(to_jsonb(x)) FROM (SELECT target_id,count(*)::int AS count FROM public.game_votes WHERE room_id=rid AND round=r.round GROUP BY target_id) x),'[]'::jsonb) ELSE '[]'::jsonb END,'events',coalesce((SELECT jsonb_agg(x ORDER BY id) FROM (SELECT id,kind,body FROM public.game_events WHERE room_id=rid ORDER BY id DESC LIMIT 40) x),'[]'::jsonb),'messages',coalesce((SELECT jsonb_agg(x ORDER BY id) FROM (SELECT id,nickname,body,channel FROM public.chat_messages WHERE room_id=rid AND channel=channel_name ORDER BY id DESC LIMIT 60) x),'[]'::jsonb),'channel',channel_name,'server_time',now()); END $$;
