import {describe,it,expect} from 'vitest';
import {canTarget,defaultDeck} from '@/lib/mafia';
describe('Stage One ability rules',()=>{
 it('citizens have no night ability',()=>expect(canTarget('citizen','a','b',false)).toBe(false));
 it('jester has no night ability',()=>expect(canTarget('jester','a','b',false)).toBe(false));
 it('doctor may protect themselves',()=>expect(canTarget('doctor','a','a',false)).toBe(true));
 it('bodyguard must protect someone else',()=>expect(canTarget('bodyguard','a','a',false)).toBe(false));
 it('survivor may only protect themselves',()=>{expect(canTarget('survivor','a','a',false)).toBe(true);expect(canTarget('survivor','a','b',false)).toBe(false)});
 it('hunter gets one shot',()=>{expect(canTarget('hunter','a','b',false)).toBe(true);expect(canTarget('hunter','a','b',true)).toBe(false)});
 it('survivor gets one protection',()=>expect(canTarget('survivor','a','a',true)).toBe(false));
 it('default distribution has one role per player for 5–20 players',()=>{for(let n=5;n<=20;n++){const deck=defaultDeck(n);expect(deck).toHaveLength(n);expect(deck.filter(r=>['boss','deceiver'].includes(r)).length).toBeLessThan(n/2);expect(deck).toContain('doctor');expect(deck).toContain('detective')}});
});
