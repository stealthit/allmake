from pathlib import Path
import math,shutil,json
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor,Color,white
from reportlab.lib.utils import ImageReader
from reportlab.graphics.barcode import qr
from reportlab.graphics.shapes import Drawing
from reportlab.graphics import renderPDF
BASE=Path(__file__).resolve().parents[3]
OUT=BASE/'output/pdf/스텔스인터렉티브_스마트팩토리_AX_솔루션.pdf'
pdfmetrics.registerFont(TTFont('AX',str(BASE/'research/ax-regular.ttf')))
pdfmetrics.registerFont(TTFont('AXB',str(BASE/'research/ax-bold.ttf')))
W,H=960,540
NAVY='#12354F';INK='#172F43';MUTED='#577085';ORANGE='#24759B';LINE='#D5E2EB';BG='#EEF5F9';TEAL='#209D99'
c=canvas.Canvas(str(OUT),pagesize=(W,H))
c.setTitle('STEALTH | 스마트팩토리 AX 제조 솔루션')
c.setAuthor('STEALTH INTERACTIVE')
c.setSubject('스마트공장·제조 AI 수요기업을 위한 공급기업 소개')
all_text=[]
page_number=1
def rect(x,y,w,h,fill=BG,stroke=None,r=0):
 c.setFillColor(HexColor(fill));c.setStrokeColor(HexColor(stroke or fill))
 if r:c.roundRect(x,H-y-h,w,h,r,fill=1,stroke=bool(stroke))
 else:c.rect(x,H-y-h,w,h,fill=1,stroke=bool(stroke))
def line(x1,y1,x2,y2,color=LINE,width=1):
 c.setStrokeColor(HexColor(color));c.setLineWidth(width);c.line(x1,H-y1,x2,H-y2)
def txt(x,y,text,size=15,bold=False,color=INK):
 c.setFont('AXB' if bold else 'AX',size);c.setFillColor(HexColor(color));c.drawString(x,H-y-size*.88,str(text));all_text.append(str(text))
def para(x,y,text,w,size=13,color=MUTED,bold=False,leading=None):
 leading=leading or size*1.65
 font='AXB' if bold else 'AX'
 lines=[]
 for paragraph in text.split('\n'):
  current=''
  for word in paragraph.split():
   candidate=(current+' '+word).strip()
   if current and pdfmetrics.stringWidth(candidate,font,size)>w:
    lines.append(current);current=word
   else:current=candidate
  if current:lines.append(current)
 for i,t in enumerate(lines):txt(x,y+i*leading,t,size,bold,color)
 return y+len(lines)*leading
def image(file,x,y,w,h=None):
 im=ImageReader(str(file));iw,ih=im.getSize();h=h or w*ih/iw
 c.drawImage(im,x,H-y-h,width=w,height=h,mask='auto')
 return h
def logo(name,x,y,height=20):
 # Crop and invert in the PDF graphics layer; supplied bitmap bytes stay intact.
 bounds={'culturit':(338,84,58,16,225,43),'stealth':(1124,408,126,111,830,154)}
 iw,ih,left,top,bw,bh=bounds[name];scale=height/bh;width=bw*scale
 c.saveState();clip=c.beginPath();clip.rect(x,H-y-height,width,height);c.clipPath(clip,stroke=0,fill=0)
 mask=[0,55,0,55,0,55] if name=='culturit' else [240,255,240,255,240,255]
 resource={'imgObj':None}
 c.drawImage(str(BASE/f'stealth-production/public/sfax/assets/logo-{name}-source.png'),x-left*scale,H-y-(ih-top)*scale,width=iw*scale,height=ih*scale,mask=mask,extraReturn=resource)
 if name=='culturit':
  resource['imgObj']._decode=[1,0,1,0,1,0]
 c.restoreState();all_text.append('CULTURIT' if name=='culturit' else 'STEALTH')
 return width
def symbol(x,y,size=32):
 left,top,bw,bh=50,206,1155,861
 scale=min(size/bw,size/bh)
 file=BASE/'stealth-production/public/sfax/assets/smart-factory-ai-symbol.png'
 iw,ih=ImageReader(str(file)).getSize()
 c.saveState();clip=c.beginPath();clip.rect(x,H-y-size,size,size);c.clipPath(clip,stroke=0,fill=0)
 image(file,x+(size-bw*scale)/2-left*scale,y+(size-bh*scale)/2-top*scale,iw*scale,ih*scale)
 c.restoreState()
def brand_signature(x,y,height=23):
 logo('stealth',x,y,height)
 scale=height/23
 txt(x+34*scale,y+height+6*scale,'SMART FACTORY AX',9*scale,False,'#526B74')
def brand(y=28,color=INK):
 brand_signature(52,y)
 txt(674,y+8,'MANUFACTURING SOLUTIONS',10,True,MUTED)
def image_fill(file,x,y,w,h,r=16):
 im=ImageReader(str(file));iw,ih=im.getSize();scale=max(w/iw,h/ih)
 c.saveState();clip=c.beginPath();clip.roundRect(x,H-y-h,w,h,r);c.clipPath(clip,stroke=0,fill=0)
 image(file,x+(w-iw*scale)/2,y+(h-ih*scale)/2,iw*scale,ih*scale)
 c.restoreState()
def header(label,title,subtitle=''):
 rect(0,0,W,H,'#FFFFFF');brand();txt(52,77,label,10,True,ORANGE);txt(52,101,title,29,True)
 if subtitle:para(52,143,subtitle,856,12.5)
def footer(n,source='',dark=False):
 global page_number
 page_number+=1;n=page_number
 fg='#92A3BB' if dark else '#718196';line(52,496,908,496,'#314058' if dark else LINE)
 txt(52,509,'STEALTH INTERACTIVE | MANUFACTURING SOLUTIONS',8.5,False,fg)
 txt(876,508,f'{n:02d}',10,True,fg)
 if source:para(52,470,source,850,8.1,color=fg,leading=11.5)
 c.showPage()
def pill(x,y,text,color=ORANGE,bg='#FFF0E8'):
 width=pdfmetrics.stringWidth(text,'AX',10.5)+20;rect(x,y,width,24,bg,r=4);txt(x+10,y+6,text,10.5,False,color);return width
def card(x,y,w,h,title,body,kicker=None):
 rect(x,y,w,h,'#FFFFFF',LINE,8)
 if kicker:txt(x+20,y+18,kicker,10,True,ORANGE);ty=y+43
 else:ty=y+20
 txt(x+20,ty,title,17,True);para(x+20,ty+33,body,w-40,12.2)
def stat(x,y,value,label,detail='',w=240,dark=False):
 txt(x,y,value,34,True,'#FFFFFF' if dark else INK)
 txt(x,y+49,label,12.5,False,'#D3DDE9' if dark else MUTED)
 if detail:para(x,y+73,detail,w,9.5,color='#B4C2D3' if dark else '#7B899A')
def process_icon(kind,x,y,size=28):
 c.saveState();c.translate(x,H-y-size);c.scale(size/28,size/28)
 c.setStrokeColor(HexColor('#B9E4EE'));c.setLineWidth(1.6);c.setLineCap(1);c.setLineJoin(1)
 if kind==0:
  c.circle(11.5,16,6.4,stroke=1,fill=0);c.line(16.2,11.4,23,4.8)
  c.line(8.5,16,14.5,16);c.line(11.5,13,11.5,19)
 elif kind==1:
  c.roundRect(4.5,5,19,18,2,stroke=1,fill=0);c.line(4.5,17.5,23.5,17.5)
  c.line(11,5,11,17.5);c.line(15,13,20,13);c.line(15,9.2,19,9.2)
 elif kind==2:
  c.circle(14,14,9.3,stroke=1,fill=0)
  path=c.beginPath();path.moveTo(8.8,14.2);path.lineTo(12.3,10.5);path.lineTo(19.8,18.3);c.drawPath(path)
 else:
  c.circle(14,14,5.3,stroke=1,fill=0)
  for k in range(8):
   t=math.pi*k/4;c.line(14+8*math.cos(t),14+8*math.sin(t),14+10.8*math.cos(t),14+10.8*math.sin(t))
  c.circle(14,14,1.5,stroke=1,fill=0)
 c.restoreState()
def capability_icon(kind,x,y,size=30):
 c.saveState();c.translate(x,H-y-size);c.scale(size/32,size/32)
 c.setStrokeColor(HexColor('#287A9D'));c.setLineWidth(1.7);c.setLineCap(1);c.setLineJoin(1)
 if kind==0:
  c.line(3,4,29,4);c.roundRect(5,7,15,20,2,stroke=1,fill=0)
  c.roundRect(20,7,8,12,1,stroke=1,fill=0);c.circle(12.5,19,3.7,stroke=1,fill=0)
  c.line(9,10.5,16,10.5);c.line(23,15,25,15)
 elif kind==1:
  path=c.beginPath();path.moveTo(16,29);path.lineTo(28,22);path.lineTo(28,9);path.lineTo(16,2);path.lineTo(4,9);path.lineTo(4,22);path.close();c.drawPath(path)
  c.line(4,22,16,15);c.line(28,22,16,15);c.line(16,15,16,2);c.line(10,25.5,22,18.5)
 elif kind==2:
  path=c.beginPath();path.moveTo(16,29);path.lineTo(27,24);path.lineTo(26,13);path.curveTo(25,7,21,4,16,2);path.curveTo(11,4,7,7,6,13);path.lineTo(5,24);path.close();c.drawPath(path)
  path=c.beginPath();path.moveTo(10,16);path.lineTo(14,12);path.lineTo(22,21);c.drawPath(path)
 elif kind==3:
  path=c.beginPath();path.moveTo(6,29);path.lineTo(20,29);path.lineTo(26,23);path.lineTo(26,3);path.lineTo(6,3);path.close();c.drawPath(path)
  c.line(20,29,20,23);c.line(20,23,26,23);c.line(10,21,16,21);c.line(10,16,21,16);c.line(10,11,21,11)
 elif kind==4:
  c.line(4,28,4,4);c.line(4,4,29,4)
  path=c.beginPath();path.moveTo(8,10);path.lineTo(14,19);path.lineTo(21,14);path.lineTo(28,25);c.drawPath(path)
  for px,py in [(8,10),(14,19),(21,14),(28,25)]:c.circle(px,py,1.5,stroke=1,fill=0)
 else:
  c.roundRect(3,9,22,18,2,stroke=1,fill=0);c.line(3,22,25,22);c.line(10,4,19,4);c.line(14.5,4,14.5,9)
  rectpath=c.beginPath();rectpath.roundRect(22,2,8,18,1.5);c.setFillColor(HexColor('#FFFFFF'));c.drawPath(rectpath,stroke=1,fill=1)
  c.line(25,5,27,5)
 c.restoreState()
def qrcode(url,x,y,size=77):
 widget=qr.QrCodeWidget(url);b=widget.getBounds();d=Drawing(size,size,transform=[size/(b[2]-b[0]),0,0,size/(b[3]-b[1]),0,0]);d.add(widget);renderPDF.draw(d,c,x,H-y-size)
SITE='https://www.stealthinteractive.co.kr/sfax'

def image_crop(file,box,x,y,w,h,cover=False):
 im=ImageReader(str(file));iw,ih=im.getSize()
 left,top,right,bottom=box;bw=right-left;bh=bottom-top
 scale=(max if cover else min)(w/bw,h/bh);dx=x+(w-bw*scale)/2;dy=y+(h-bh*scale)/2
 c.saveState();clip=c.beginPath()
 if cover:clip.rect(x,H-y-h,w,h)
 else:clip.rect(dx,H-dy-bh*scale,bw*scale,bh*scale)
 c.clipPath(clip,stroke=0,fill=0)
 image(file,dx-left*scale,dy-top*scale,iw*scale,ih*scale)
 c.restoreState()

ASSETS=BASE/'stealth-production/public/sfax/assets'
SOLUTIONS=json.loads((BASE/'stealth-production/tools/sfax/solutions.json').read_text())
def fit_image(file,x,y,w,h):
 im=ImageReader(str(file));iw,ih=im.getSize();scale=min(w/iw,h/ih)
 image(file,x+(w-iw*scale)/2,y+(h-ih*scale)/2,iw*scale,ih*scale)
def solution_table(s,x=505,y=211,w=403):
 cols=[w*.46,w*.27,w*.27]
 rect(x,y,w,34,NAVY,r=5)
 left=x
 for title,cw in zip(s['uiHeaders'],cols):
  txt(left+12,y+9,title,12,True,'#FFFFFF');left+=cw
 for rownum,row in enumerate(s['uiRows']):
  yy=y+34+rownum*38;rect(x,yy,w,38,BG if rownum%2==0 else '#FFFFFF')
  left=x
  for val,cw in zip(row,cols):
   para(left+12,yy+11,val,cw-22,12.1,color=INK,leading=17)
   left+=cw
  line(x,yy+38,x+w,yy+38)
# Cover
rect(0,0,W,H,'#F0F5F7')
brand()
txt(52,108,'MANUFACTURING SOLUTIONS',11,True,ORANGE)
txt(52,149,'제조의 문제를,',38,True,INK)
txt(52,205,'작동하는 솔루션으로.',38,True,ORANGE)
para(54,282,'스텔스인터렉티브가 제조 전문 파트너·솔루션 기업과 함께\n생산·물류·데이터·업무를 연결하는 구성을 제안합니다.',435,14,leading=24)
image_fill(ASSETS/'factory.jpg',548,108,360,309,15)
line(52,369,494,369)
for i,t in enumerate(['MES · WMS','Big Data Platform','안전환경','그룹웨어 · 전자증빙','Vision AI','3D · Digital Twin']):
 x=52+(i%3)*148;y=391+(i//3)*34
 txt(x,y,t,11.4,True,MUTED)
txt(52,492,'STEALTH INTERACTIVE · 스마트팩토리 AX 솔루션 소개',11,False,MUTED)
c.showPage()
# One page for project management; twelve pages for concrete solution examples.
header('PROJECT MANAGEMENT','스텔스인터렉티브가 총괄하고, 전문 파트너가 실행합니다.','고객 소통과 프로젝트 관리는 스텔스인터렉티브가 맡습니다.')
rect(190,183,580,113,'#EDF5F1','#B9D5C8',9)
txt(220,202,'프로젝트 총괄 · 고객 소통 창구',12,True,'#326B53')
txt(220,231,'스텔스인터렉티브',25,True)
txt(220,270,'기획 · 일정 · 품질 관리 · 파트너 조율 · 통합 검수',13,False,'#426758')
line(480,296,480,324,'#9AB9AD')
rect(98,324,764,124,'#F3F6F8',r=9)
txt(340,339,'스텔스의 총괄 아래 분야별 실행',12,False,MUTED)
for x,title,body in [(116,'제조업 파트너','공정·설비 분석과 현장 적용·검증'),(489,'솔루션 회사','제조·물류·안전·업무 솔루션 구현')]:
 rect(x,367,355,63,'#FFFFFF',r=5)
 txt(x+17,378,title,17,True)
 txt(x+17,406,body,12.2,False,MUTED)
txt(52,469,'참여 파트너와 수행 범위는 프로젝트에 맞춰 구성합니다.',11,False,MUTED)
footer(2)
EXAMPLES={
 'mes-wms':{
  'issue':'생산 실적과 재고 기록이 달라, 출하 전에 자재 위치와 LOT를 다시 확인해야 합니다.',
  'features':['공정별 작업지시와 실적을 함께 조회','LOT별 입고·투입·적치·출하 이력 연결','ERP 기준정보와 현장 기록 연계'],
  'useTitle':'작업지시부터 출하까지, LOT로 이어지는 운영',
  'result':'생산 담당자와 창고 담당자가 같은 LOT의 진행 상태와 재고 위치를 확인합니다.'},
 'big-data':{
  'issue':'불량이 늘어도 설비·생산·검사 데이터가 나뉘어 있어 당시 공정 조건을 찾기 어렵습니다.',
  'features':['PLC·센서·MES 데이터의 시간·단위 정리','Hadoop/HDFS 등 분산 저장·처리 구성','LOT별 공정 추이와 품질 이력 비교'],
  'useTitle':'수집한 데이터를, 공정 이상을 찾는 분석 화면으로',
  'result':'문제가 생긴 시간대와 LOT를 선택해 설비 조건, 수집 상태, 품질 이력을 함께 비교합니다.'},
 'safety':{
  'issue':'점검표와 사진이 따로 보관돼 발견한 위험요소가 누구에게 배정됐고 조치됐는지 알기 어렵습니다.',
  'features':['모바일 점검표와 현장 사진 기록','위험요소별 담당자·기한·완료 이력 관리','환경 측정·교육·사업장 현황 통합 조회'],
  'useTitle':'현장의 발견에서, 담당자의 개선조치까지',
  'result':'위험 발견, 담당 배정, 조치 자료와 재점검 결과를 한 항목의 이력으로 확인합니다.'},
 'groupware':{
  'issue':'현장의 구매 품의, 증빙 확인, ERP 입력이 분리돼 같은 정보를 반복 입력하고 대조합니다.',
  'features':['부서·금액·사업장별 결재선 적용','요청 문서와 전자증빙·첨부 이력 연결','승인 결과와 ERP 전표·구매 업무 연계'],
  'useTitle':'구매 요청과 증빙을, 승인·ERP 업무에 연결',
  'result':'결재 문서와 증빙을 함께 확인하고 승인 후 미전송·불일치 건을 찾아 후속 처리합니다.'},
 'vision-ai':{
  'issue':'물류 라벨은 수기로 기록하고 제품 외관은 사람마다 다른 기준으로 확인해 누락과 재검이 생깁니다.',
  'features':['코일·팔레트·라벨 검출과 LOT 문자 인식','흠집·오염·라벨 누락 등 불량 후보 표시','작업자의 확인·보류·재검 결과 축적'],
  'useTitle':'물류 인식과 제품 불량 검출을, 업무 기록으로',
  'result':'물류는 LOT·위치를 WMS에 연결하고, 제품 검사는 결함 후보와 작업자 재검 이력을 남깁니다.'},
 'digital-twin':{
  'issue':'설비나 운전 조건을 바꾸려면 실제 생산을 조정해야 해 여러 대안을 빠르게 비교하기 어렵습니다.',
  'features':['도면·실측으로 설비·공정의 3D 모델 구성','가상 공간에서 조건별 분포·민감도 비교','MES·QMS·센서 이력과 연결해 모델 갱신'],
  'useTitle':'가상 조건 비교에서, 현장 데이터와 디지털트윈까지',
  'result':'기준안과 변경안을 가상 공간에서 비교한 뒤 실제 생산·품질 데이터로 적용 범위를 확인합니다.'},
}
# Concrete, reproducible operations in the local demonstration screens.
WORKED_EXAMPLES={
 'mes-wms':{
  'useTitle':'작업지시와 재고 이동을 같은 기준으로 확인합니다.',
  'scenario':'적용 예시 · 부품 제조공장의 작업지시 완료와 원자재 10 PAL 공정 투입을 확인합니다.',
  'steps':[
   ('작업지시를 선택','WO-100428 / AX-100의 계획 1,000개, 실적 820개와 진행 상태를 조회합니다.'),
   ('실적과 이동을 기록','작업지시를 완료 처리하고, 창고에서 WH-01의 원자재 10 PAL을 WH-02로 이동합니다.'),
   ('잔량과 LOT 이력을 확인','원자재·재공·완제품의 합계 2,846 PAL과 선택한 LOT의 공정 경로를 확인합니다.')],
  'headers':['재고 위치','이동 전','이동 후'],
  'rows':[['WH-01 원자재','1,120 PAL','1,110 PAL'],['WH-02 재공','726 PAL','736 PAL'],['WH-03 완제품','1,000 PAL','1,000 PAL']],
  'result':'실적과 재고 위치를 함께 확인하고, 이동 전후 총수량이 같은지 검토합니다.'},
 'big-data':{
  'useTitle':'PLC·MES·센서 데이터를 수집하고 분석합니다.',
  'scenario':'적용 예시 · 수집 작업을 실행해 Hadoop/HDFS 적재 상태와 공정 변수 추이를 확인합니다.',
  'steps':[
   ('수집 원천과 작업을 선택','PLC·MES·센서 원천을 조회하고 Stream·Batch·ETL 작업을 구분해 확인합니다.'),
   ('Hadoop/HDFS 적재 흐름 확인','Run sample pipeline으로 예시 수집을 실행하고 Kafka·HDFS·Spark SQL 흐름을 살펴봅니다.'),
   ('기간별 추이와 품질을 비교','Analytics에서 기간을 바꿔 온도·압력·RPM 추이를 비교하고 누락·중복 등 데이터 품질을 확인합니다.')],
  'headers':['데이터 원천','예시 레코드','수집 방식'],
  'rows':[['PLC','42.7 M','Stream'],['MES','8.1 M','Batch'],['Sensors','361.9 M','Stream']],
  'result':'데이터 수집 상태에서 공정 분석으로 이어지는 화면을 확인합니다.'},
 'safety':{
  'useTitle':'미완료 점검을 찾아 현장의 조치를 기록합니다.',
  'scenario':'적용 예시 · 창고 점검 항목을 찾아 완료 처리하고 위험요소·환경 측정 기록을 함께 확인합니다.',
  'steps':[
   ('사업장·점검 상태로 조회','Inspections에서 Warehouse를 선택하고 완료·대기·미착수 항목을 구분합니다.'),
   ('현장 확인과 조치 반영','Fire protection check를 완료로 바꾸고 Risk Issues에서 위험요소별 조치도 확인합니다.'),
   ('환경과 미완료 항목 확인','완료 건수의 변화를 확인하고 Environment에서 대기·수질 등 환경 측정 예시를 조회합니다.')],
  'headers':['점검 항목','구역','상태 예시'],
  'rows':[['소방 점검','Warehouse','Completed'],['폐기물 추적','Warehouse','Not Started'],['환기 점검','Machining','Pending']],
  'result':'사업장별 미완료 업무와 점검·조치 상태를 같은 체계로 확인합니다.'},
 'groupware':{
  'useTitle':'전자증빙을 확인하고 결재 결과를 남깁니다.',
  'scenario':'적용 예시 · 1,250,000원 전자증빙을 검토하고 보완·반려·승인 처리와 결재 이력을 확인합니다.',
  'steps':[
   ('요청 문서와 증빙을 선택','Electronic Invoice Approval을 선택해 금액·요청 부서·현재 상태와 첨부 증빙을 확인합니다.'),
   ('검토 결과를 처리','Request info로 보완을 요청하거나 Return·Approve로 해당 문서의 처리 상태를 바꿉니다.'),
   ('결재 상태와 문서 이력 조회','Approval Path와 History를 확인하고 Documents에서 유형·상태별 문서를 다시 조회합니다.')],
  'headers':['문서','처리 전','처리 예시'],
  'rows':[['전자증빙 1,250,000원','Pending','Approved'],['지출 요청 340,000원','Pending','별도 검토'],['자재 구매 4,500,000원','In Review','별도 검토']],
  'result':'선택한 문서의 증빙·처리 상태·결재 이력을 함께 확인합니다.'},
 'vision-ai':{
  'useTitle':'물류 라벨과 제품 불량 후보를 검토합니다.',
  'scenario':'적용 예시 · 금속판 스크래치와 제품 라벨 검출 결과를 보고 작업자의 판정·재검 의견을 남깁니다.',
  'steps':[
   ('검사 샘플을 선택','샘플 1~10을 전환하며 정상 이미지와 스크래치 후보, 제품 라벨 영역을 확인합니다.'),
   ('제품 불량 후보를 판정','Human Confirmation에서 NG·OK·Recheck를 선택하고 검토 의견을 입력해 판정을 기록합니다.'),
   ('물류·LOT 이력과 함께 확인','Inspection History에서 판정 이력을 보고 LOT Traceability·Warehouse로 물류 연결 흐름을 확인합니다.')],
  'headers':['검토 대상','검출 예시','후속 확인'],
  'rows':[['표면 Scratch','0.98','작업자 재검'],['Product Label','0.99','LOT 대조'],['Sample #1','NG 후보','판정·의견 저장']],
  'result':'AI 검출 후보와 작업자의 최종 확인을 구분해 이력으로 남깁니다.'},
 'digital-twin':{
  'useTitle':'가상 조건을 바꾸고 결과를 나란히 비교합니다.',
  'scenario':'적용 예시 · 3D 설비를 탐색하고 시나리오·투입 조건을 바꾸며 비교 화면의 변화를 확인합니다.',
  'steps':[
   ('3D 설비와 공정 구간 탐색','Feed System·Mixing Tank·Process Chamber 등을 선택하고 모델·분포·공정 보기를 전환합니다.'),
   ('조건과 시나리오 변경','Scenario A·B를 선택하거나 투입량·온도·속도·압력·냉각 조건 슬라이더를 조정합니다.'),
   ('비교 결과와 데이터 연결 범위 확인','평균·최고 온도와 체류시간 변화를 비교합니다. 실제 디지털트윈은 MES·QMS·센서 연결을 검토합니다.')],
  'headers':['단순 계산 예시','Scenario A','Scenario B'],
  'rows':[['평균 온도','184.2 °C','177.6 °C'],['최고 온도','209.8 °C','203.1 °C'],['체류 시간','42.0 sec','38.5 sec']],
  'result':'가상 조건 비교용 계산 예시이며, 실제 해석·공정 성능을 나타내지 않습니다.'},
}
for key,worked in WORKED_EXAMPLES.items():EXAMPLES[key].update(worked)

for s in SOLUTIONS:
 example=EXAMPLES[s['id']]
 header(s['category'],s['title'],s['headline'])
 txt(52,184,'현장의 문제',14,True,INK)
 para(52,211,example['issue'],320,14,leading=23)
 txt(52,293,'주요 기능',14,True,s['accent'])
 for j,((title,_),detail) in enumerate(zip(s['features'],example['features'])):
  y=320+j*53
  txt(52,y,title,13.5,True,INK)
  para(52,y+22,detail,320,12.5,leading=17)
 fit_image(BASE/'research/solution_images_20261204'/f"{s['id']}.jpg",400,182,508,286)
 txt(400,479,'솔루션 화면 예시 · 가상 데이터',10.5,False,MUTED)
 c.linkURL(SITE+'#experience/'+s['id'],(400,H-468,908,H-182),relative=0)
 footer(3)
 header(s['category']+' | 적용 예시',example['useTitle'],example['scenario'])
 for j,step in enumerate(s['flow']):
  x=52+j*216
  rect(x,181,208,43,'#F3F6F8',r=5)
  txt(x+14,195,step,13,True,s['accent'])
 txt(52,249,'체험 화면으로 확인하는 업무',14.5,True,INK)
 for j,(title,bodytext) in enumerate(example['steps']):
  y=280+j*65
  txt(52,y,title,13.5,True,INK)
  para(52,y+23,bodytext,408,12.5,leading=18)
 txt(505,249,'샘플 데이터 · 확인 결과',14.5,True,INK)
 solution_table({**s,'uiHeaders':example['headers'],'uiRows':example['rows']},x=505,y=270,w=403)
 txt(505,430,'운영에서 확인할 점',12.5,True,s['accent'])
 para(505,453,example['result'],403,12,leading=18)
 footer(4)
# A concise contact page completes the solution catalogue.
header('SOLUTION CONSULTATION','우리 공장에 필요한 솔루션부터 이야기해 주세요.','제조·물류·데이터·안전·업무·Vision AI·디지털트윈 중 필요한 분야를 알려주세요.')
for i,(title,bodytext) in enumerate([
 ('현재의 불편','어떤 공정·업무에서 문제가 반복되나요?'),
 ('사용 중인 시스템','ERP·MES·WMS·설비 데이터가 있나요?'),
 ('필요한 기능','화면 예시에서 어떤 기능이 필요한가요?')]):
 x=52+i*291
 rect(x,181,274,106,BG,LINE,7)
 txt(x+18,198,title,16,True)
 para(x+18,230,bodytext,238,13,leading=21)
rect(52,311,856,155,'#EDF5F1',r=10)
txt(75,332,'스텔스인터렉티브 · 제조 솔루션 상담',23,True,INK)
txt(76,377,'min@stealthinteractive.co.kr',19,True,'#286D54')
txt(76,417,'아래 QR로 솔루션 화면 예시를 직접 확인할 수 있습니다.',12.5,False,MUTED)
rect(804,349,81,81,'#FFFFFF',r=3);qrcode(SITE,806,351,77)
c.linkURL(SITE,(797,H-439,891,H-342),relative=0)
footer(15)
# Thank you
rect(0,0,W,H,BG)
brand_signature(W/2-125,120,46.4)
title='감사합니다.'
txt((W-pdfmetrics.stringWidth(title,'AXB',46))/2,232,title,46,True,NAVY)
text='제조현장에 필요한 솔루션을 연결하겠습니다.'
txt((W-pdfmetrics.stringWidth(text,'AX',16))/2,306,text,16,False,MUTED)
line(351,362,609,362)
txt(377,389,'STEALTH INTERACTIVE',15,True,INK)
txt(362,425,'min@stealthinteractive.co.kr',14,False,MUTED)
footer(16)
c.save()
targets=[BASE/'output/pdf/컬처릿_스텔스_제조AX_솔루션.pdf',BASE/'output/pdf/컬처릿_스텔스_제조AX_공동제안.pdf',ASSETS/'제조AX_솔루션_소개자료.pdf',ASSETS/'제조AX_공동제안_소개자료.pdf',ASSETS/'스텔스인터렉티브_스마트팩토리_AX_솔루션.pdf']
for target in targets:shutil.copy2(OUT,target)
(BASE/'output/reposition_20261204/pdf_text.json').write_text(json.dumps(all_text,ensure_ascii=False,indent=2))
print(json.dumps({'pdf':str(OUT),'pages':page_number,'bytes':OUT.stat().st_size},ensure_ascii=False))
