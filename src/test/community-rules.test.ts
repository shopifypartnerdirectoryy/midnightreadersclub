import {describe,expect,it} from 'vitest';
import {CHALLENGE,PACKAGES,SHELVES,WEIGHTS,generateEditorialPack,readingPercent} from '@/features/community/types';

describe('Midnight Readers Club policies',()=>{
 it('keeps the three registration prices at the supplied amounts',()=>{expect(PACKAGES.map(item=>[item.name,item.price])).toEqual([['Basic',150],['Standard',275],['Premium',395]]);});
 it('keeps the reading challenge and recognition dates exact',()=>{expect(CHALLENGE).toEqual({start:'2026-07-01',end:'2027-06-30',awards:'2027-09-03'});});
 it('keeps competition weights totaling one hundred percent',()=>{expect(Object.values(WEIGHTS).reduce((sum,value)=>sum+value,0)).toBe(100);});
 it('preserves the eight reading shelf categories',()=>{expect(SHELVES).toEqual(['Currently Reading','Completed','Next Reads','Want to Read','On Hold','Dropped','Want to Reread','Favorites']);});
 it('calculates and clamps reading progress',()=>{expect(readingPercent(50,200)).toBe(25);expect(readingPercent(240,200)).toBe(100);expect(readingPercent(5,0)).toBe(0);});
 it('uses the supplied synopsis and clearly labels non-reader editorial examples',()=>{const draft=generateEditorialPack({title:'Blame It on Socrates',genre:'Literary Fiction',synopsis:'A professor receives a long-lost letter. He revisits old choices.'});expect(draft.discussionPrompts).toHaveLength(4);expect(draft.sampleComment).toContain('Blame It on Socrates');expect(draft.illustrativeReview).toContain('not a reader’s account');expect(draft.pollQuestion).toContain('Blame It on Socrates');expect(draft.discussionPrompts.join(' ')).toContain('A professor receives a long-lost letter.');});
});