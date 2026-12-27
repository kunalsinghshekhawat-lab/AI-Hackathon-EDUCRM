# Builds ../documents/Cost-per-Seat.xlsx. Run: python3 scripts/cost.py (needs openpyxl), then open and save in Excel to refresh values.
from openpyxl import Workbook
from openpyxl.styles import Font,PatternFill,Alignment
W=Workbook();s=W.active;s.title='Cost per seat';n=W.create_sheet('Sources');A='Arial'
fill=lambda c:PatternFill('solid',fgColor=c)
def put(w,c,v,b=0,col='000000',f=None,nf=None,size=10):
    x=w[c];x.value=v;x.font=Font(name=A,size=size,bold=bool(b),color=col);x.alignment=Alignment(vertical='center',wrap_text=c[0] in 'EF' or w is n)
    if f:x.fill=fill(f)
    if nf:x.number_format=nf
R='₹#,##0.0'
put(s,'A1','EduCRM: cost per counsellor seat per month',1,size=15)
put(s,'A2','Change the blue numbers. Everything else recalculates.')
def head(r,v):
    for c,t in zip('ABCDE',v): put(s,f'{c}{r}',t,1,'FFFFFF','101C32')
def inp(r,name,vals,note,nf='#,##0.0##'):
    put(s,f'A{r}',name);put(s,f'E{r}',note)
    for c,v in zip('BCD',vals): put(s,f'{c}{r}',v,col='0000FF',f='FFF9DB',nf='#,##0' if isinstance(v,int) else nf)
def frm(r,name,f,note,b=0,nf=R,color=None):
    put(s,f'A{r}',name,b,f=color)
    for c in 'BCD': put(s,f'{c}{r}','='+f.replace('#',c),b,f=color,nf=nf)
    put(s,f'E{r}',note,f=color)
head(4,['Result, ₹ per seat per month','Small','Medium','Large','What it covers'])
frm(5,'Server, database and backup','(#14*#15+#16*#17)*#18/#13','One office-controlled server, as built')
frm(6,'Messages','#19*#20+#21*#22+#23/#13','WhatsApp, SMS and provider plan')
frm(7,'Support','#24*#25/#13','Staff time for updates, users and backup checks')
frm(8,'Cost per seat, before GST','#5+#6+#7','The figure to quote. Medium is the reference case',1,'₹#,##0','DCE7FA')
frm(9,'Cost per seat, with GST','#8+#26*(#5+#6)','GST on bought services only',0,'₹#,##0')
frm(10,'Extra if calls use a cloud provider','#27*#28','Not in the figure above. Offices keep their desk phones',0,'₹#,##0')
head(12,['Inputs','Small','Medium','Large','Basis'])
inp(13,'Counsellor seats',(25,100,500),'Three sizes of institution')
inp(14,'Servers',(1,1,2),'Large adds a second server for the PostgreSQL version')
inp(15,'Server price, $ a month',(24,44,84),'Source 1: 4, 8 and 16 GB plans')
inp(16,'Backup storage, GB',(40,100,500),'Assumption')
inp(17,'Backup price, $ per GB',(.05,.05,.05),'Typical price. Confirm before use','0.00')
inp(18,'Rupees per dollar',(92.87,92.87,92.87),'Source 2, 25 Dec 2026','0.00')
inp(19,'WhatsApp messages per seat',(400,600,600),'Assumption: about 25 each working day')
inp(20,'WhatsApp utility price, ₹',(.115,.115,.115),'Source 3','0.000')
inp(21,'SMS per seat',(50,50,50),'Assumption')
inp(22,'SMS price, ₹',(.18,.18,.18),'Source 4','0.00')
inp(23,'Provider plan, ₹ a month',(999,999,9999),'Source 5: published range ₹999 to ₹9,999')
inp(24,'Support hours a month',(3,8,24),'Assumption')
inp(25,'Staff cost, ₹ an hour',(600,600,600),'Assumption')
inp(26,'GST',(.18,.18,.18),'Source 5','0%')
inp(27,'Outgoing call minutes per seat',(300,300,300),'Assumption')
inp(28,'Cloud call price, ₹ a minute',(.8,.8,.8),'Source 4, an older figure. Get a quotation','0.00')
put(s,'A30','Not included: setup and data migration, an independent security test, laptops, office internet, desk phones and software margin.')
put(s,'A31','AI cost is zero, because the product makes no AI calls. This is an estimate, not a vendor quotation.')
for c,w in zip('ABCDE',(40,12,12,12,58)): s.column_dimensions[c].width=w
put(n,'A1','Sources, checked 27 December 2026',1,size=13)
for i,(a,b) in enumerate([('1. Amazon Lightsail Linux plans','https://docs.aws.amazon.com/lightsail/latest/userguide/amazon-lightsail-bundles.html'),('2. Trading Economics, USD/INR','https://tradingeconomics.com/india/currency'),('3. Meta India rate card from 1 Oct 2026, as reported by Talko','https://www.thetalko.in/blog/whatsapp-business-api-pricing-india-2026'),('4. Exotel rates, as reported by CloudTalk','https://www.cloudtalk.io/blog/exotel-pricing/'),('5. WhatsApp provider plans and GST, MyOperator','https://myoperator.com/blog/whatsapp-business-api-pricing-india-2026')],3): put(n,f'A{i}',a);put(n,f'B{i}',b)
n.column_dimensions['A'].width=58;n.column_dimensions['B'].width=84
s.sheet_view.showGridLines=n.sheet_view.showGridLines=False
s.page_setup.orientation='landscape';s.page_setup.fitToWidth=1;s.page_setup.fitToHeight=1;s.sheet_properties.pageSetUpPr.fitToPage=True
W.save('../documents/Cost-per-Seat.xlsx')
