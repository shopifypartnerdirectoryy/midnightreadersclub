import {describe,expect,it} from 'vitest';
import {BOOK_STATISTICS,resolveBookStatistics,validateBenchmarks} from '@/features/community/statistics';
import {rankingScores,type Engagement} from '@/features/community/types';

const activity:Engagement={book_id:'book-one',reading:2,completed:1,votes:3,rating:4,ratings:2,participants:5,discussions:6,likes:7,want_to_read:8,next_reads:9,on_hold:10,dropped:11,want_to_reread:12,reviews:13,comments:14};
const specified={currently_reading:250,completed:175,want_to_read:120,good_book_votes:90,reviews:75};

describe('saved book display statistics',()=>{
 for(const [key,value] of Object.entries(specified)){
  it(`displays the saved ${key} figure from the administrator test`,()=>{
   const {display}=resolveBookStatistics({benchmarks:specified},activity);
   expect(display[key as keyof typeof display]).toBe(value);
  });
 }
 it('uses genuine totals when a benchmark was not entered',()=>{
  const {display}=resolveBookStatistics({benchmarks:{}},activity);
  expect(display).toEqual({currently_reading:2,completed:1,good_book_votes:3,average_rating:4,total_ratings:2,likes:7,want_to_read:8,next_reads:9,on_hold:10,dropped:11,want_to_reread:12,reviews:13,comments:14,views:0});
 });
 it('honors explicitly saved zero instead of falling back to reader totals',()=>{
  expect(resolveBookStatistics({benchmarks:{completed:0}},activity).display.completed).toBe(0);
 });
 it('does not alter competition inputs or genuine reader figures',()=>{
  const before=rankingScores([activity]);
  const result=resolveBookStatistics({benchmarks:specified},activity);
  expect(result.actual.completed).toBe(1);
  expect(activity.votes).toBe(3);
  expect(rankingScores([activity])).toEqual(before);
 });
 it('supports all fourteen statistics for any existing or newly added book',()=>{
  const benchmarks=Object.fromEntries(BOOK_STATISTICS.map(({key})=>[key,key==='average_rating'?4.7:45]));
  expect(resolveBookStatistics({benchmarks}).display).toEqual(benchmarks);
 });
 it('rejects negative, fractional, non-finite and non-numeric counts',()=>{
  for(const value of [-1,0.5,Infinity,NaN,'250'])expect(()=>validateBenchmarks({completed:value})).toThrow();
 });
 it('restricts average ratings to the five-star scale',()=>{
  expect(validateBenchmarks({average_rating:5})).toEqual({average_rating:5});
  expect(()=>validateBenchmarks({average_rating:5.1})).toThrow();
 });
 it('rejects unknown fields instead of silently saving them',()=>{
  expect(()=>validateBenchmarks({fake_votes:10})).toThrow();
 });
});