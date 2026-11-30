import type { Database } from '@/integrations/supabase/types';
export type Book = Database['public']['Tables']['books']['Row'];
export type Contribution = Database['public']['Tables']['contributions']['Row'];
export type CommunityEvent = Database['public']['Tables']['community_events']['Row'];
export type Shelf = Database['public']['Tables']['reader_shelves']['Row'];
export type Engagement = Database['public']['Views']['book_engagement']['Row'];
export const SHELVES = ['Currently Reading','Completed','Next Reads','Want to Read','On Hold','Dropped','Want to Reread','Favorites'] as const;
export const PACKAGES = [
 {name:'Basic',price:150,benefits:['Official registration in the reading challenge','Placement in the reading schedule','Introduction to the community','Coordinated reading and discussion period','Participation certificate']},
 {name:'Standard',price:275,benefits:['Everything in Basic','Enhanced community visibility','Priority feature during the scheduled reading period','Additional reader engagement activities','Extended visibility throughout the challenge']},
 {name:'Premium',price:395,benefits:['Everything in Standard','Featured spotlight placement among participating titles','Expanded visibility across partner reading communities','Additional reader engagement support','Priority scheduling','Enhanced promotional visibility']},
] as const;
export const CHALLENGE = {start:'2026-07-01',end:'2027-06-30',awards:'2027-09-03'};
export const WEIGHTS = {votes:30,rating:20,completed:20,participants:15,discussions:10,likes:5};
export function readingPercent(current:number,total:number) { return total>0?Math.min(100,Math.max(0,Math.round(current/total*100))):0; }
export type EditorialDraftInput = Pick<Book,'title'|'genre'|'synopsis'>;
export interface EditorialDraftPack { discussionPrompts:string[]; sampleComment:string; illustrativeReview:string; pollQuestion:string; pollOptions:string[]; }
export function generateEditorialPack(book:EditorialDraftInput):EditorialDraftPack {
 const opening=book.synopsis.trim().split(/(?<=[.!?])\s+/u)[0]||`${book.title} is described as a ${book.genre} book.`;
 const genre=book.genre.toLowerCase();
 const lens=/mystery|suspense|thriller/.test(genre)?'unanswered questions, evidence, and interpretations':/personal growth|memoir|self-help/.test(genre)?'reflection, practical application, and personal growth':/fantasy/.test(genre)?'the mythology, world, and choices described in the synopsis':/historical/.test(genre)?'the historical setting and social context named in the synopsis':/romance/.test(genre)?'relationship dynamics and emotional stakes described in the synopsis':'the ideas and relationships named in the synopsis';
 return {
  discussionPrompts:[
   `The supplied synopsis for ${book.title} opens with “${opening}” What expectation does that opening create?`,
   `For this ${genre} book, what would you like to explore about ${lens}? Use details the book actually provides.`,
   `Which interpretation of the premise would a reader defend, and what passages could support or challenge it?`,
   `What question about the themes introduced in “${opening}” would you bring to the reading group?`,
  ],
  sampleComment:`MRC Editorial note for ${book.title}, based on its supplied synopsis: “${opening}” Which idea would you like to keep in view as we read?`,
  illustrativeReview:`Illustrative editorial review based only on the supplied synopsis: ${book.title} is presented as a ${genre} book, beginning with “${opening}” This is a synopsis-based preview, not a reader’s account, rating, or endorsement.`,
  pollQuestion:`Based on the supplied synopsis of ${book.title}, which aspect would you most like to discuss?`,
  pollOptions:[`The premise introduced for ${book.title}`,`The themes named in ${book.title}’s synopsis`,`The questions left open by ${book.title}’s synopsis`],
 };
}
export function rankingScores(rows:Engagement[]) {
 return rows.map(row=>({ ...row,score:Object.entries(WEIGHTS).reduce((score,[key,weight])=>{
 const metric=key as keyof typeof WEIGHTS;
 const value=Number(row[metric]??0);
 const max=metric==='rating'?5:Math.max(0,...rows.map(r=>Number(r[metric]??0)));
 return score+(max>0?value/max*weight:0);
 },0)})).sort((a,b)=>b.score-a.score);
}
export function pageHead(title:string,description:string) {return {meta:[{title:`${title} | Midnight Readers Club`},{name:'description',content:description},{property:'og:title',content:`${title} | Midnight Readers Club`},{property:'og:description',content:description},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]};}
