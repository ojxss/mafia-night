import asyncio,re
from pathlib import Path
from playwright.async_api import async_playwright,expect
v=dict(re.findall(r'^([^#=]+)=[\"\']?([^\n\"\']+)',Path('/dev-server/.env').read_text(),re.M));url=v['VITE_SUPABASE_URL'];key=v['VITE_SUPABASE_PUBLISHABLE_KEY']
async def main():
 async with async_playwright() as p:
  browser=await p.chromium.launch(headless=True);ctx=[];tok=[];ids=[]
  for i in range(6):
   c=await browser.new_context();ctx.append(c);resp=await c.request.post(url+'/auth/v1/signup',headers={'apikey':key},data={'data':{'nickname':'extended '+str(i)}});s=await resp.json();assert resp.ok;tok.append(s['access_token']);ids.append(s['user']['id'])
  async def rpc(i,op,rid=None,args={},ok=True):
   resp=await ctx[i].request.post(url+'/rest/v1/rpc/mafia_command',headers={'apikey':key,'Authorization':'Bearer '+tok[i]},data={'op':op,'rid':rid,'args':args});data=await resp.json();assert resp.ok==ok,str(data);return data
  async def snap(i,rid):
   resp=await ctx[i].request.post(url+'/rest/v1/rpc/mafia_snapshot',headers={'apikey':key,'Authorization':'Bearer '+tok[i]},data={'rid':rid});assert resp.ok;return await resp.json()
  rid=await rpc(0,'create',args={'name':'Extended test','nickname':'extended 0','capacity':5,'mode':'hybrid'});s=await snap(0,rid);code=s['room']['code']
  for i in range(1,5):await rpc(i,'join',args={'code':code,'nickname':'extended '+str(i)})
  await rpc(5,'join',args={'code':code,'nickname':'overflow'},ok=False)
  for i in range(5):await rpc(i,'ready',rid)
  await rpc(0,'start',rid,{'deck':['boss','jester','doctor','citizen','survivor']})
  s=[await snap(i,rid) for i in range(5)];assert sorted(x['role']['role'] for x in s)==sorted(['boss','jester','doctor','citizen','survivor'])
  await rpc(0,'settings',rid,{'reveal':'manual','voting':'public'})
  for phase in ['roles','night','day','discussion']:await rpc(0,'next',rid,{'phase':phase})
  j=next(i for i,x in enumerate(s) if x['role']['role']=='jester');target=ids[j]
  for i in range(5):
   if i!=j:await rpc(i,'vote',rid,{'target':target})
  assert len((await snap(j,rid))['votes'])==4
  await rpc(0,'next',rid,{'phase':'voting'});s=await snap(0,rid);assert s['room']['winner']=='jester';assert all(x['revealed_role'] is None for x in s['players'])
  await rpc(1,'reveal',rid,{'target':target},False)
  await rpc(0,'reveal',rid,{'target':target});assert next(x for x in (await snap(0,rid))['players'] if x['user_id']==target)['revealed_role']=='jester'
  print('PASS manual deck, capacity limit, public votes, Jester win, manual reveal restrictions')
  await rpc(0,'reset',rid)
  for i in range(5):await rpc(i,'ready',rid)
  await rpc(0,'start',rid)
  for phase in ['roles','night','day','discussion']:await rpc(0,'next',rid,{'phase':phase})
  await rpc(1,'vote',rid,{'target':ids[2]});await rpc(2,'vote',rid,{'target':ids[1]});await rpc(0,'next',rid,{'phase':'voting'});s=await snap(0,rid);assert s['room']['phase']=='results';assert all(x['alive'] for x in s['players']);assert s['events'][-2]['kind']=='tie' or any(x['kind']=='tie' for x in s['events'])
  print('PASS tied vote eliminates nobody')
  # timing with no host UI: use existing room 15-second phases
  await rpc(0,'settings',rid,{'duration':15});await rpc(0,'next',rid,{'phase':'results'})
  page=await ctx[4].new_page();await page.goto('http://localhost:8080/?room='+code,wait_until='domcontentloaded')
  # API contexts do not have browser auth storage; create guest spectator through UI
  await page.get_by_role('textbox',name='اسمك في اللعبة',exact=True).fill('Timer spectator')
  await page.get_by_role('checkbox',name='الدخول كمشاهد (بدون تصويت أو تدخل)').check()
  await page.get_by_role('button',name='دخول الغرفة',exact=True).click()
  await expect(page.get_by_test_id('phase')).to_have_text('الليل')
  await expect(page.get_by_test_id('phase')).to_have_text('النهار',timeout=22000)
  print('PASS automatic server timer advances without host online')
  await browser.close()
asyncio.run(main())
