CREATE OR REPLACE FUNCTION public.valid_book_benchmarks(value jsonb) RETURNS boolean LANGUAGE plpgsql IMMUTABLE SET search_path=public AS $$
DECLARE item record; numeric_value numeric;
BEGIN
 IF value IS NULL OR jsonb_typeof(value) <> 'object' THEN RETURN false; END IF;
 FOR item IN SELECT key, val FROM jsonb_each(value) AS entry(key,val) LOOP
  IF item.key NOT IN ('currently_reading','completed','want_to_read','next_reads','on_hold','dropped','want_to_reread','views','average_rating','total_ratings','good_book_votes','reviews','comments','likes') OR jsonb_typeof(item.val) <> 'number' THEN RETURN false; END IF;
  numeric_value := (item.val #>> '{}')::numeric;
  IF numeric_value < 0 THEN RETURN false; END IF;
  IF item.key = 'average_rating' THEN
   IF numeric_value > 5 THEN RETURN false; END IF;
  ELSIF numeric_value <> trunc(numeric_value) OR numeric_value > 9007199254740991 THEN RETURN false;
  END IF;
 END LOOP;
 RETURN true;
END $$;
REVOKE ALL ON FUNCTION public.valid_book_benchmarks(jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.valid_book_benchmarks(jsonb) TO anon,authenticated,service_role;
ALTER TABLE public.books ADD CONSTRAINT books_valid_benchmarks CHECK (public.valid_book_benchmarks(benchmarks));
CREATE OR REPLACE VIEW public.book_engagement AS
 SELECT b.id AS book_id,
 (SELECT count(*) FROM public.reader_shelves s WHERE s.book_id=b.id AND s.category='Currently Reading') AS reading,
 (SELECT count(*) FROM public.reader_shelves s WHERE s.book_id=b.id AND s.category='Completed') AS completed,
 (SELECT count(DISTINCT s.user_id) FROM public.reader_shelves s WHERE s.book_id=b.id) AS participants,
 (SELECT count(*) FROM public.good_book_votes v WHERE v.book_id=b.id) AS votes,
 (SELECT coalesce(avg(r.rating),0) FROM public.book_ratings r WHERE r.book_id=b.id) AS rating,
 (SELECT count(*) FROM public.book_ratings r WHERE r.book_id=b.id) AS ratings,
 (SELECT count(*) FROM public.contributions c WHERE c.book_id=b.id AND c.source='reader' AND c.published) AS discussions,
 (SELECT count(*) FROM public.contribution_likes l JOIN public.contributions c ON c.id=l.contribution_id WHERE c.book_id=b.id AND c.source='reader' AND c.published) AS likes,
 (SELECT count(*) FROM public.reader_shelves s WHERE s.book_id=b.id AND s.category='Want to Read') AS want_to_read,
 (SELECT count(*) FROM public.reader_shelves s WHERE s.book_id=b.id AND s.category='Next Reads') AS next_reads,
 (SELECT count(*) FROM public.reader_shelves s WHERE s.book_id=b.id AND s.category='On Hold') AS on_hold,
 (SELECT count(*) FROM public.reader_shelves s WHERE s.book_id=b.id AND s.category='Dropped') AS dropped,
 (SELECT count(*) FROM public.reader_shelves s WHERE s.book_id=b.id AND s.category='Want to Reread') AS want_to_reread,
 (SELECT count(*) FROM public.contributions c WHERE c.book_id=b.id AND c.source='reader' AND c.published AND c.kind='review') AS reviews,
 (SELECT count(*) FROM public.contributions c WHERE c.book_id=b.id AND c.source='reader' AND c.published AND c.kind='comment') AS comments
 FROM public.books b WHERE b.published;
GRANT SELECT ON public.book_engagement TO anon,authenticated;
GRANT ALL ON public.book_engagement TO service_role;
COMMENT ON VIEW public.book_engagement IS 'Public anonymous aggregate totals for published books only. Genuine reader activity only: exclude editorial content and administrator display benchmarks.';