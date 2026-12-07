"""Build the four-page SFAX handout and the public download aliases."""
from pathlib import Path
import json
import shutil
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import ImageReader
from reportlab.graphics.barcode import qr
from reportlab.graphics.shapes import Drawing
from reportlab.graphics import renderPDF

BASE = Path(__file__).resolve().parents[3]
REPO = BASE / 'stealth-production'
ASSETS = REPO / 'public/sfax/assets'
OUT = BASE / 'output/pdf/스텔스인터렉티브_스마트팩토리_AX_솔루션.pdf'
SITE = 'https://www.stealthinteractive.co.kr/sfax'
W, H = A4
M = 40
CONTENT = W - M * 2
INK = '#173747'
MUTED = '#526B74'
ACCENT = '#26768B'
GREEN = '#326B53'
PALE_GREEN = '#EDF5F1'
PALE_BLUE = '#F3F6F8'
LINE = '#D7E3E7'
pdfmetrics.registerFont(TTFont('AX', str(BASE / 'research/ax-regular.ttf')))
pdfmetrics.registerFont(TTFont('AXB', str(BASE / 'research/ax-bold.ttf')))
c = canvas.Canvas(str(OUT), pagesize=A4)
c.setTitle('STEALTH | SMART FACTORY AX · 제조 솔루션 소개 · 4쪽')
c.setAuthor('STEALTH INTERACTIVE')
c.setSubject('협업 방식과 6대 스마트팩토리 솔루션을 소개하는 4쪽 요약본')
text_boxes = []

def rect(x, y, w, h, fill, border=None, radius=0):
    c.setFillColor(HexColor(fill))
    c.setStrokeColor(HexColor(border or fill))
    c.roundRect(x, H-y-h, w, h, radius, fill=1, stroke=bool(border))

def line(x, y, right, color=LINE):
    c.setStrokeColor(HexColor(color)); c.setLineWidth(.7)
    c.line(x, H-y, right, H-y)

def txt(x, y, text, size=12, bold=False, color=INK):
    font = 'AXB' if bold else 'AX'
    width = pdfmetrics.stringWidth(str(text), font, size)
    c.setFont(font, size); c.setFillColor(HexColor(color))
    c.drawString(x, H-y-size*.88, str(text))
    text_boxes.append({'page': c.getPageNumber(), 'x': x, 'y': y, 'w': width, 'h': size, 'text': str(text)})

def para(x, y, text, width, size=12, color=MUTED, leading=None, bold=False):
    leading = leading or size*1.6
    lines = []
    for paragraph in text.split('\n'):
        current = ''
        for word in paragraph.split():
            candidate = (current+' '+word).strip()
            if current and pdfmetrics.stringWidth(candidate, 'AXB' if bold else 'AX', size) > width:
                lines.append(current); current = word
            else: current = candidate
        if current: lines.append(current)
    for i, value in enumerate(lines): txt(x, y+i*leading, value, size, bold, color)
    return y+len(lines)*leading

def center(y, text, size=12, bold=False, color=INK):
    width = pdfmetrics.stringWidth(text, 'AXB' if bold else 'AX', size)
    txt((W-width)/2, y, text, size, bold, color)

def image(file, x, y, w, h, cover=False):
    im = ImageReader(str(file)); iw, ih = im.getSize()
    scale = (max if cover else min)(w/iw, h/ih)
    xx = x+(w-iw*scale)/2; yy = y+(h-ih*scale)/2
    c.saveState(); path = c.beginPath(); path.rect(x,H-y-h,w,h)
    c.clipPath(path,stroke=0,fill=0)
    c.drawImage(im,xx,H-yy-ih*scale,iw*scale,ih*scale,mask='auto')
    c.restoreState()

def brand(x=M, y=32, height=20):
    scale = height/154; width = 830*scale
    c.saveState(); path = c.beginPath(); path.rect(x,H-y-height,width,height)
    c.clipPath(path,stroke=0,fill=0)
    c.drawImage(str(ASSETS/'logo-stealth-source.png'), x-126*scale, H-y-(408-111)*scale,
                1124*scale,408*scale,mask=[240,255,240,255,240,255])
    c.restoreState()
    txt(x+34*height/23,y+height+6*height/23,'SMART FACTORY AX',9*height/23,color=MUTED)

def footer(number):
    line(M, 805, W-M)
    txt(M, 816, 'STEALTH INTERACTIVE', 8, color=MUTED)
    txt(W-M-12, 815, f'{number:02d}', 9, True, MUTED)
    c.showPage()

def header(label, title, subtitle=''):
    rect(0,0,W,H,'#FFFFFF'); brand()
    txt(M,96,label,10,True,ACCENT)
    para(M,118,title,CONTENT,25,INK,33,True)
    if subtitle: para(M,158,subtitle,CONTENT,11.5,MUTED,17)

def qr_code(url,x,y,size):
    widget=qr.QrCodeWidget(url);b=widget.getBounds()
    drawing=Drawing(size,size,transform=[size/(b[2]-b[0]),0,0,size/(b[3]-b[1]),0,0])
    drawing.add(widget);renderPDF.draw(drawing,c,x,H-y-size)

# 1. Cover: one clear promise, a substantial visual and a compact solution index.
rect(0,0,W,H,'#F3F6F8');brand()
txt(M,113,'MANUFACTURING SOLUTIONS',10.5,True,ACCENT)
txt(M,151,'제조의 문제를,',33,True)
txt(M,198,'작동하는 솔루션으로.',33,True,ACCENT)
para(M,265,'생산·물류 운영부터 데이터 분석, AI와 디지털트윈까지.\n스텔스인터렉티브가 현장에 필요한 솔루션을 구성하고 구축을 관리합니다.',CONTENT,11.8,leading=20)
image(ASSETS/'factory.jpg',M,332,CONTENT,286,True)
for i,(title,detail) in enumerate([('MES · WMS','생산·물류 운영'),('Big Data','제조 데이터 기반'),('안전환경','점검·개선조치'),('그룹웨어','결재·전자증빙'),('Vision AI','물류·불량 검출'),('Digital Twin','3D 시뮬레이션')]):
    x=M+(i%3)*174;y=651+(i//3)*65
    txt(x,y,title,12,True)
    txt(x,y+22,detail,10.5,color=MUTED)
footer(1)

# 2. A single substantive company / collaboration page.
header('PROJECT MANAGEMENT','스텔스인터렉티브가 총괄하고,\n전문 파트너가 함께 구현합니다.')
para(M,196,'고객 요구사항을 실행 가능한 범위로 정리하고,\n현장 적용부터 시스템 연계·통합 검수까지 관리합니다.',CONTENT,11.5,leading=19)
rect(M,252,CONTENT,75,PALE_GREEN,radius=8)
txt(M+18,265,'프로젝트 총괄 · 고객 소통',9.5,True,GREEN)
txt(M+18,287,'스텔스인터렉티브',20,True)
para(M+284,270,'기획·일정·품질 관리\n파트너 조율·시스템 연계·검수',CONTENT-302,10.2,GREEN,18)
partner_w=(CONTENT-18)/2
for x,title,body in [(M,'제조업 파트너','공정·설비와 작업 흐름 분석,\n현장 적용 조건과 운영 방식 검증'),(M+partner_w+18,'솔루션 회사','솔루션과 기술 제공·구현,\n기존 시스템·데이터와의 연계')]:
    rect(x,343,partner_w,89,PALE_BLUE,radius=6)
    txt(x+16,357,title,14,True)
    para(x+16,384,body,partner_w-32,10.4,leading=16)
txt(M,458,'스텔스인터렉티브가 맡는 구체적인 업무',17,True)
responsibilities=[
    ('요구사항·범위 정의','현장 문제와 기존 시스템을 확인하고,\n필수 기능·우선순위·구축 범위를 정합니다.','요구사항 · 우선순위 · 구축 범위'),
    ('파트너 구성·역할 조율','파트너별 담당 업무와 책임을 정하고,\n협업 중 누락·중복되는 업무를 조율합니다.','역할 분담 · 협업 체계'),
    ('일정·진행 관리','단계별 일정과 진행 상황을 공유하고,\n이슈·변경 요청의 영향과 대응을 정리합니다.','추진 일정 · 이슈 · 변경 내역'),
    ('화면·데이터·시스템 연계','사용자 화면·업무 흐름을 설계하고,\n데이터·권한·기존 시스템 연계를 조율합니다.','화면 구성 · 업무 흐름 · 연계 기준'),
    ('품질 확인·통합 검수','기능·연계 검증 기준을 정하고,\n통합 시험과 보완 사항의 조치를 확인합니다.','검증 항목 · 시험 결과 · 보완 목록'),
    ('교육·운영 인계','사용자 교육과 운영 인계를 조율하고,\n문의·개선 요청의 담당 범위를 합의합니다.','운영 안내 · 교육 · 인계 항목'),
]
col_w=(CONTENT-22)/2
for i,(title,detail,output) in enumerate(responsibilities):
    x=M+(i%2)*(col_w+22);y=497+(i//2)*88
    txt(x,y,f'{i+1:02d}',9.5,True,GREEN)
    txt(x+23,y-2,title,11.7,True)
    para(x,y+22,detail,col_w,10.3,MUTED,15)
    txt(x,y+64,output,9.3,True,GREEN)
para(M,773,'참여 파트너와 수행 범위는 프로젝트에 맞춰 구성합니다.',CONTENT,9.5,MUTED)
footer(2)

# 3. Six readable solution briefs: trigger, concrete function and resulting workflow.
header('MANUFACTURING SOLUTIONS','현장의 문제에서 출발하는 6대 솔루션')
para(M,158,'각 화면을 클릭하면 해당 솔루션의 기능을 직접 확인할 수 있습니다.',CONTENT,10.7,MUTED,16)
solutions=[
    ('mes-wms','MES · WMS','생산·물류 운영','#326B53','생산 실적과 재고가 따로 관리될 때','작업지시·실적·LOT 추적·재고·출하 관리','현장 실적에서 출하까지 한 흐름으로'),
    ('big-data','Big Data Platform','제조 데이터 기반','#26768B','설비·시스템 데이터가 흩어져 있을 때','PLC·MES 수집, Hadoop/HDFS 저장·분석','수집·저장·분석을 하나의 기반으로'),
    ('safety','안전환경 솔루션','점검·개선조치','#A4772D','점검 후 개선조치의 진행이 보이지 않을 때','모바일 점검·위험 등록·담당 배정·조치 확인','점검부터 개선까지 이력으로 관리'),
    ('groupware','그룹웨어·전자증빙','결재·업무 연계','#5F6393','증빙과 결재 결과를 반복 입력할 때','구매·품의·증빙·승인과 ERP 업무 연계','현장 요청에서 회계 처리까지 연결'),
    ('vision-ai','Vision AI','물류·불량 Detection','#6E5B91','물류 이동·외관 검사를 수기로 남길 때','객체·라벨 OCR, 불량 후보 검출·작업자 확인','영상의 인식 결과를 물류·품질 기록으로'),
    ('digital-twin','3D · Digital Twin','시뮬레이션·가상 검증','#367675','실제 설비 변경 전 조건을 비교해야 할 때','3D 모델·조건별 시뮬레이션·실제 이력 연계','가상 조건 비교 후 현장에서 검증'),
]
gap=14;cw=(CONTENT-gap)/2;ch=190
for i,(key,title,category,color,problem,function,result) in enumerate(solutions):
    x=M+(i%2)*(cw+gap);y=185+(i//2)*(ch+gap)
    rect(x,y,cw,ch,'#FFFFFF',LINE,6)
    rect(x,y,3,ch,color)
    txt(x+13,y+10,title,13,True)
    txt(x+13,y+29,category,9.3,color=color)
    image(BASE/'research/solution_images_20261204'/f'{key}.jpg',x+13,y+48,cw-26,82)
    para(x+13,y+137,problem,cw-26,9.3,MUTED,13)
    para(x+13,y+154,function,cw-26,9.2,INK,13)
    txt(x+13,y+173,result,8.9,True,color)
    c.linkURL(SITE+'#experience/'+key,(x,H-y-ch,x+cw,H-y),relative=0)
txt(M,790,'화면과 데이터는 솔루션 이해를 돕기 위한 가상 예시입니다.',8.5,color=MUTED)
footer(3)

# 4. A useful closing page: consultation brief and an immediate next action.
rect(0,0,W,H,'#F3F6F8');brand()
txt(M,113,'LET’S BUILD YOUR NEXT FACTORY',10.5,True,ACCENT)
txt(M,158,'우리 공장의 다음 변화,',30,True)
txt(M,202,'필요한 솔루션부터.',30,True,ACCENT)
para(M,270,'현장의 과제와 현재 시스템을 알려주세요.\n필요한 기능과 연계 범위를 함께 정리하겠습니다.',CONTENT,12,leading=21)
rect(M,347,CONTENT,144,'#FFFFFF',radius=8)
txt(M+22,367,'상담 시 함께 확인할 내용',15,True)
for i,(title,body) in enumerate([('현장의 과제','개선하고 싶은 공정과 반복 업무'),('현재 시스템','ERP·MES·WMS, 설비와 보유 데이터'),('희망 범위','필요한 기능, 우선순위와 일정')]):
    txt(M+22,404+i*25,title,10.5,True,ACCENT)
    txt(M+119,404+i*25,body,10.5,color=MUTED)
txt(M,530,'프로젝트 상담',11,True,ACCENT)
txt(M,555,'min@stealthinteractive.co.kr',18,True)
c.linkURL(SITE+'#contact',(M,H-584,W-M,H-527),relative=0)
txt(M,601,'www.stealthinteractive.co.kr/sfax',11.5,color=MUTED)
qr_code(SITE+'#contact',W-M-102,628,102)
txt(M,655,'감사합니다.',25,True)
para(M,702,'웹에서 여섯 솔루션을 직접 체험하고,\n프로젝트 상담을 남기실 수 있습니다.',CONTENT-130,11,MUTED,19)
c.linkURL(SITE,(M,H-746,W-M,H-595),relative=0)
footer(4)
c.save()

for target in [BASE/'output/pdf/스텔스인터렉티브_스마트팩토리_AX_솔루션_4쪽.pdf',
               BASE/'output/pdf/컬처릿_스텔스_제조AX_솔루션.pdf',BASE/'output/pdf/컬처릿_스텔스_제조AX_공동제안.pdf',
               ASSETS/'제조AX_솔루션_소개자료.pdf',ASSETS/'제조AX_공동제안_소개자료.pdf',
               ASSETS/'스텔스인터렉티브_스마트팩토리_AX_솔루션.pdf']:
    shutil.copy2(OUT,target)
audit_dir=BASE/'output/reposition_20261204/four_page_brochure';audit_dir.mkdir(parents=True,exist_ok=True)
(audit_dir/'text-layout.json').write_text(json.dumps(text_boxes,ensure_ascii=False,indent=2))
print(json.dumps({'pdf':str(OUT),'pages':4,'bytes':OUT.stat().st_size},ensure_ascii=False))
