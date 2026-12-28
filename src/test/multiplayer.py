import asyncio,json,re
from pathlib import Path
from playwright.async_api import async_playwright,expect
values=dict(re.findall(r'^([^#=]+)=[\"\']?([^\n\"\']+)',Path('/dev-server/.env').read_text(),re.M))
url=values['VITE_SUPABASE_URL'];key=values['VITE_SUPABASE_PUBLISHABLE_KEY']
async def main():
 async with async_playwright() as pw:
  browser=await pw.chromium.launch(headless=True);pages=[];tokens=[];contexts=[]
  async def rpc(i,op,rid,args={},ok=True):
   resp=await contexts[i].request.post(url+'/rest/v1/rpc/mafia_command',headers={'apikey':key,'Authorization':'Bearer '+tokens[i]},data={'op':op,'rid':rid,'args':args});data=await resp.json()
   if ok: assert resp.ok,f'{op}: {data}'
   else: assert not resp.ok,f'Unauthorized {op} accepted'
   return data
  async def snap(i,rid):
   resp=await contexts[i].request.post(url+'/rest/v1/rpc/mafia_snapshot',headers={'apikey':key,'Authorization':'Bearer '+tokens[i]},data={'rid':rid});data=await resp.json();assert resp.ok,str(data);return data
  try:
   for i in range(6):
    ctx=await browser.new_context(viewport={'width':1280,'height':1800});contexts.append(ctx);page=await ctx.new_page();pages.append(page)
    page.on('pageerror',lambda e:print('PAGEERROR',e))
    await page.goto('http://localhost:8080',wait_until='domcontentloaded')
    await page.get_by_role('button',name='إنشاء غرفة' if i==0 else 'الانضمام لغرفة',exact=True).click()
    await page.get_by_role('textbox',name='اسمك في اللعبة',exact=True).fill('اختبار '+str(i+1))
    if i==0:
     await page.get_by_role('textbox',name='اسم الغرفة',exact=True).fill('ليلة الاختبار')
    else:
     await page.get_by_role('textbox',name='رمز الغرفة',exact=True).fill(code)
     if i==5:await page.get_by_role('checkbox',name='الدخول كمشاهد (بدون تصويت أو تدخل)').check()
    async with page.expect_response(lambda r:'/auth/v1/signup' in r.url and r.request.method=='POST') as response:
     await page.get_by_role('button',name='إنشاء الغرفة' if i==0 else 'دخول الغرفة',exact=True).click()
    data=await (await response.value).json();assert 'access_token' in data,str({k:v for k,v in data.items() if k not in ['access_token','refresh_token']});tokens.append(data['access_token'])
    await expect(page.get_by_test_id('room-code')).to_be_visible()
    if i==0:code=await page.get_by_test_id('room-code').inner_text()
   # obtain id via readable rooms query
   resp=await contexts[0].request.get(url+'/rest/v1/rooms?select=id&code=eq.'+code,headers={'apikey':key,'Authorization':'Bearer '+tokens[0]});rid=(await resp.json())[0]['id']
   print('PASS six independent UI guest sessions create/join including spectator')
   for page in pages[:5]:await page.get_by_role('button',name='أنا جاهز',exact=True).click()
   await expect(pages[0].get_by_role('button',name='ابدأ اللعبة',exact=True)).to_be_enabled()
   await pages[0].get_by_role('button',name='ابدأ اللعبة',exact=True).click()
   await expect(pages[0].get_by_test_id('phase')).to_have_text('توزيع الأدوار')
   states=[await snap(i,rid) for i in range(6)]
   assert len([s for s in states if s['role']])==5
   assert states[5]['role'] is None
   ids=[next(p['user_id'] for p in s['players'] if p['nickname']=='اختبار '+str(i+1)) for i,s in enumerate(states)]
   for i in range(6):
    resp=await contexts[i].request.get(url+'/rest/v1/game_roles?select=*',headers={'apikey':key,'Authorization':'Bearer '+tokens[i]});rows=await resp.json();assert len(rows)==(1 if i<5 else 0);assert all(row['user_id']==ids[i] for row in rows)
   await rpc(1,'next',rid,{'phase':'roles'},False)
   await rpc(0,'settings',rid,{'duration':15})
   await rpc(0,'pause',rid);paused=await snap(0,rid);assert paused['room']['paused']
   await rpc(0,'next',rid,{'phase':'roles'},False)
   await rpc(0,'pause',rid);await rpc(0,'next',rid,{'phase':'roles'})
   await expect(pages[0].get_by_test_id('phase')).to_have_text('الليل')
   print('PASS private assignments, spectator has no role, non-host control rejected, pause/resume')
   boss=next(i for i,s in enumerate(states[:5]) if s['role']['role']=='boss');doctor=next(i for i,s in enumerate(states[:5]) if s['role']['role']=='doctor');detective=next(i for i,s in enumerate(states[:5]) if s['role']['role']=='detective');victim=next(i for i,s in enumerate(states[:5]) if s['role']['role']=='citizen');other=next(i for i,s in enumerate(states[:5]) if s['role']['role']=='citizen' and i!=victim)
   await rpc(boss,'action',rid,{'target':ids[victim]});await rpc(boss,'action',rid,{'target':ids[other]},False)
   await rpc(doctor,'action',rid,{'target':ids[doctor]});await rpc(detective,'action',rid,{'target':ids[boss]});assert (await snap(detective,rid))['action']['result']=='mafia'
   assert (await snap(other,rid))['action'] is None
   await rpc(5,'action',rid,{'target':ids[boss]},False)
   await rpc(0,'next',rid,{'phase':'night'});await expect(pages[victim].get_by_text('أنت شبح. لديك دردشة منفصلة، ولا يمكنك التدخل.',exact=True)).to_be_visible()
   await rpc(victim,'chat',rid,{'body':'سر الأشباح فقط'});assert (await snap(victim,rid))['messages'][-1]['body']=='سر الأشباح فقط';assert all(m['body']!='سر الأشباح فقط' for m in (await snap(other,rid))['messages'])
   await rpc(0,'next',rid,{'phase':'day'});await rpc(0,'next',rid,{'phase':'discussion'})
   await expect(pages[other].get_by_test_id('phase')).to_have_text('التصويت')
   await rpc(victim,'vote',rid,{'target':ids[boss]},False);await rpc(5,'vote',rid,{'target':ids[boss]},False)
   await rpc(other,'vote',rid,{'target':ids[boss]});await rpc(other,'vote',rid,{'target':ids[doctor]},False)
   assert (await snap(boss,rid))['votes']==[]
   for i in [doctor,detective]:await rpc(i,'vote',rid,{'target':ids[boss]})
   await rpc(0,'next',rid,{'phase':'voting'})
   await expect(pages[0].get_by_test_id('phase')).to_have_text('فازت المدينة')
   finished=await snap(0,rid);assert finished['room']['winner']=='town';assert all(p['revealed_role'] for p in finished['players'] if not p['spectator'])
   await pages[0].screenshot(path='/tmp/browser/mafia/results.png')
   await rpc(0,'reset',rid);await expect(pages[0].get_by_test_id('phase')).to_have_text('غرفة الانتظار')
   assert (await snap(0,rid))['role'] is None
   print('PASS night kill/investigation, duplicate ability rejected, isolated ghost chat, ghost/spectator voting denied, secret vote privacy, town victory and replay')
  except Exception:
   for i,page in enumerate(pages):
    print('FAILED page',i,page.url);print(await page.locator('body').aria_snapshot());await page.screenshot(path=f'/tmp/browser/mafia/failure-{i}.png')
   raise
  await browser.close()
asyncio.run(main())
