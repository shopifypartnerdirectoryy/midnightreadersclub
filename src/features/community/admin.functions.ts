import {createServerFn} from '@tanstack/react-start';
import {requireSupabaseAuth} from '@/integrations/supabase/auth-middleware';
import {z} from 'zod';
import {validateBenchmarks} from './statistics';

const bookSaveSchema=z.object({
 id:z.uuid().optional(),title:z.string().trim().min(1),author:z.string().trim().min(1),
 slug:z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/,'Use lowercase letters, numbers and hyphens for the book address.'),
 genre:z.string().trim().min(1),subgenre:z.string(),description:z.string().trim().min(1),
 synopsis:z.string().trim().min(1),cover_url:z.string(),format:z.string(),
 total_pages:z.number().int().positive(),publication_date:z.string().nullable(),
 isbn:z.string().nullable(),purchase_url:z.string().nullable(),
 featured:z.boolean(),published:z.boolean(),eligible:z.boolean(),source:z.string(),
 discussion_prompts:z.array(z.string().trim().min(1)),
 benchmarks:z.unknown().transform(validateBenchmarks),
});

export const saveBookAndSettings=createServerFn({method:'POST'})
 .middleware([requireSupabaseAuth])
 .inputValidator((input:unknown)=>bookSaveSchema.parse(input))
 .handler(async({data,context})=>{
  const {data:allowed,error}=await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'admin'});
  if(error||!allowed)throw new Error('Administrator access is required to save books.');
  const {id,...record}=data;
  const result=id
   ?await context.supabase.from('books').update(record).eq('id',id).select('*').single()
   :await context.supabase.from('books').insert(record).select('*').single();
  if(result.error||!result.data)throw new Error(result.error?.message??'The book was not saved.');
  return result.data;
 });
export const getAdministration=createServerFn({method:'GET'}).middleware([requireSupabaseAuth]).handler(async({context})=>{
 const {data:allowed,error}=await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'admin'});if(error||!allowed) return {allowed:false as const};
 const [books,events,submissions,profiles,logs,messages,settings,contributions]=await Promise.all([
 context.supabase.from('books').select('*').order('created_at',{ascending:false}).limit(1000),context.supabase.from('community_events').select('*'),context.supabase.from('author_submissions').select('*').order('created_at',{ascending:false}),context.supabase.from('profiles').select('*').limit(1000),context.supabase.from('activity_logs').select('*').order('created_at',{ascending:false}).limit(50),context.supabase.from('contact_messages').select('*').order('created_at',{ascending:false}).limit(100),context.supabase.from('community_settings').select('*'),context.supabase.from('contributions').select('*').order('created_at',{ascending:false}).limit(500)]);
 for(const r of [books,events,submissions,profiles,logs,messages,settings,contributions])if(r.error)throw new Error('Administration could not be loaded.');
 return {allowed:true as const,books:books.data??[],events:events.data??[],submissions:submissions.data??[],profiles:profiles.data??[],logs:logs.data??[],messages:messages.data??[],settings:settings.data??[],contributions:contributions.data??[]};
});
