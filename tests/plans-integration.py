"""Executed by the isolated finance suite; fictional data only."""
from datetime import date,timedelta
import subprocess
code,qa=post('party_save',type='Personel',name='QA bağımsız taksit personeli',profile={},opening='0');assert code==200,qa
staff=qa['id'];TODAY=state()['today'];future=(date.fromisoformat(TODAY)+timedelta(days=5)).isoformat()
code,qa=post('account_save',name='QA taksit kasası',type='Kasa',opening='100000');assert code==200,qa
acct=qa['id']
def staff_balance():return entity('parties',staff)['balance_cents']
def cash_balance():return entity('accounts',acct)['balance_cents']
def credit(purpose,account='',settled='0'):
 return post('event_save',operation='staff_credit',partyId=staff,amount='100',settled=settled,paymentPurpose=purpose,date=TODAY,account=account)
base_cash=cash_balance();base_party=staff_balance()
for purpose in ['Maaş','Prim','Şirket adına harcama','Diğer']:
 code,res=credit(purpose);ok('Unpaid staff credit '+purpose,code==200 and staff_balance()==base_party-10000 and cash_balance()==base_cash);base_party=staff_balance()
ok('Staff collection requires account',credit('Tahsilat')[0]==422)
code,res=credit('Tahsilat',acct);ok('Staff collection increases cash and staff credit',code==200 and staff_balance()==base_party-10000 and cash_balance()==base_cash+10000)
base_party=staff_balance();base_cash=cash_balance()
code,res=credit('Maaş',acct,'100');ok('Paid accrual is not double credited',code==200 and staff_balance()==base_party and cash_balance()==base_cash-10000)
base_party=staff_balance();base_cash=cash_balance()
code,res=post('event_save',operation='employee_advance',partyId=staff,amount='50',settled='0',date=TODAY,account=acct);ok('Paid advance is staff debt and a cash outflow',code==200 and staff_balance()==base_party+5000 and cash_balance()==base_cash-5000)
base_party=staff_balance();base_cash=cash_balance()
payload=dict(requestId=str(uuid.uuid4()),operation='employee_expense',partyId=staff,amount='903,01',settled='0',date=TODAY,account=acct,planEnabled=True,partyInstallments=3,partyFirstDate=future,paymentInstallments=2,paymentFirstDate=future,paymentPaid=False,description='QA iki bağımsız plan')
code,res=call('event_save',payload);assert code==200,res
parent=res['id'];rows=[e for e in state()['events'] if (e.get('plan') or {}).get('parent_id')==parent]
claims=[e for e in rows if e['plan']['role']=='party'];payments=[e for e in rows if e['plan']['role']=='cash']
ok('Independent installment counts preserved',len(claims)==3 and len(payments)==2)
ok('Both plans retain exact cents',sum(e['amount_cents'] for e in claims)==90301 and sum(e['amount_cents'] for e in payments)==90301)
ok('Future party and unconfirmed cash do not affect balances',staff_balance()==base_party and cash_balance()==base_cash)
ok('Future party installments are clearly marked',all(e.get('future_party') and e['scheduled'] for e in claims))
code,retry=call('event_save',payload);ok('Retry creates no duplicate plan',code==200 and retry.get('duplicate') and len([e for e in state()['events'] if (e.get('plan') or {}).get('parent_id')==parent])==5)
child=payments[0];realize=dict(requestId=str(uuid.uuid4()),id=child['id'],version=child['version'],date=TODAY,reason='Gerçek ödeme doğrulandı')
code,res=call('event_realize',realize);ok('Payment confirmation debits cash only once',code==200 and cash_balance()==base_cash-child['amount_cents'] and staff_balance()==base_party)
code,res=call('event_realize',realize);ok('Payment confirmation retry is idempotent',code==200 and res.get('duplicate') and cash_balance()==base_cash-child['amount_cents'])
child=entity('events',child['id'])
ok('Controlled payment cannot be directly rewritten',post('event_save',id=child['id'],version=child['version'],operation='expense',amount='1',date=TODAY,account=acct,reason='Bypass')[0]==422)
p=entity('events',parent)
ok('Series edit protects confirmed real payments',call('event_save',{**payload,'requestId':str(uuid.uuid4()),'id':parent,'version':p['version'],'reason':'Yeniden plan'})[0]==422)
# Move only a fictional installment date inside the disposable database, proving read-time maturity without a cron.
container=os.environ['QA_SQL_CONTAINER'];query=f"USE finans_test; UPDATE fin_events SET event_date='{TODAY}' WHERE id={claims[0]['id']};"
subprocess.run(['docker','exec','-i',container,'sh','-c','exec mariadb -uroot -p"$MARIADB_ROOT_PASSWORD"'],input=query,text=True,check=True,capture_output=True)
ok('Maturity affects staff automatically on read, without another payment',staff_balance()==base_party+claims[0]['amount_cents'] and cash_balance()==base_cash-child['amount_cents'])
# Cancel/restore the series atomically, including its confirmed cash fact.
p=entity('events',parent);code,res=post('event_status',id=parent,version=p['version'],cancelled=True,reason='QA seri iptal');ok('Series cancellation reverses only recorded effects',code==200 and staff_balance()==base_party and cash_balance()==base_cash)
p=entity('events',parent);code,res=post('event_status',id=parent,version=p['version'],cancelled=False,reason='QA seri geri aç');ok('Series restore reinstates exact staff and cash effects',code==200 and staff_balance()==base_party+claims[0]['amount_cents'] and cash_balance()==base_cash-child['amount_cents'])
# No-cash installments remain usable for employee purchases.
code,res=post('event_save',operation='employee_purchase',partyId=staff,amount='10',settled='0',date=TODAY,account='',planEnabled=True,partyInstallments=2,partyFirstDate=TODAY,paymentInstallments=1,paymentFirstDate=TODAY,paymentPaid=False);ok('Employee purchase installments need no fictional source',code==200)
# Reject invalid plans before creating any records.
before_count=len(state()['events']);bad={**payload,'requestId':str(uuid.uuid4()),'partyInstallments':0}
ok('Invalid installment count rejected atomically',call('event_save',bad)[0]==422 and len(state()['events'])==before_count)

code,c=post('card_save',name='QA taksit kartı',holder='',limit='20000',opening='0',statement='0',statementDate=TODAY,due=TODAY,cutDay=int(TODAY[-2:]));assert code==200,c
card=c['id'];before_cash=cash_balance();before_party=staff_balance();before_card=entity('cards',card)['debt']
card_plan={**payload,'requestId':str(uuid.uuid4()),'account':'','cardId':card,'paymentInstallments':6,'paymentFirstDate':TODAY}
code,res=call('event_save',card_plan);assert code==200,res
card_rows=[e for e in state()['events'] if (e.get('plan') or {}).get('parent_id')==res['id']]
ok('Staff and card installments can have different counts',len([e for e in card_rows if e['plan']['role']=='party'])==3 and len([e for e in card_rows if e['plan']['role']=='card'])==6)
ok('Card purchase changes debt once and does not debit cash',round(entity('cards',card)['debt']*100)==round(before_card*100)+90301 and cash_balance()==before_cash and staff_balance()==before_party)
ok('Card installments preserve exact cents and separate periods',sum(e['card_effect'] for e in card_rows)==90301 and len({e['period_date'] for e in card_rows if e['plan']['role']=='card'})==6)
# Editing an unconfirmed plan replaces its children; obsolete parts must not revive.
p=entity('events',res['id']);code,edited=call('event_save',{**card_plan,'id':p['id'],'version':p['version'],'requestId':str(uuid.uuid4()),'partyInstallments':2,'paymentInstallments':3,'reason':'QA taksit sayısı düzeltme'});assert code==200,edited
ok('Series edit preserves total debt without duplicate effects',round(entity('cards',card)['debt']*100)==round(before_card*100)+90301)
p=entity('events',p['id']);code,r=post('event_status',id=p['id'],version=p['version'],cancelled=True,reason='QA iptal');assert code==200,r
p=entity('events',p['id']);code,r=post('event_status',id=p['id'],version=p['version'],cancelled=False,reason='QA geri aç');assert code==200,r
active=[e for e in state()['events'] if (e.get('plan') or {}).get('parent_id')==p['id'] and not e['cancelled']]
ok('Restoring edited series never revives superseded installments',len(active)==5 and round(entity('cards',card)['debt']*100)==round(before_card*100)+90301)
