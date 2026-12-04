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

# 1. Cover
rect(0,0,W,H,'#F3F6F8');brand()
txt(M,111,'MANUFACTURING SOLUTIONS',10.5,True,ACCENT)
txt(M,151,'제조의 문제를,',35,True)
txt(M,200,'작동하는 솔루션으로.',35,True,ACCENT)
para(M,269,'스텔스인터렉티브가 제조 전문 파트너·솔루션 회사와 함께\n현장에 필요한 기능과 기술을 연결합니다.',CONTENT,13,leading=21)
image(ASSETS/'factory.jpg',M,338,CONTENT,288,True)
for i,t in enumerate(['MES · WMS','Big Data Platform','안전환경','그룹웨어 · 전자증빙','Vision AI','3D · Digital Twin']):
    txt(M+(i%3)*174,665+(i//3)*35,t,11.5,True,MUTED)
para(M,755,'스마트팩토리 AX 솔루션 · 회사소개 요약',CONTENT,10.5,MUTED)
footer(1)

# 2. A single collaboration and delivery page
header('PROJECT MANAGEMENT','소통과 관리는 한곳에서,\n실행은 분야별 전문가와.')
rect(M,220,CONTENT,126,PALE_GREEN,'#BDD7C9',8)
txt(M+22,239,'프로젝트 총괄 · 고객 소통 창구',12,True,GREEN)
txt(M+22,271,'스텔스인터렉티브',25,True)
para(M+22,312,'기획 · 일정 · 품질 관리 · 파트너 조율 · 통합 검수',CONTENT-44,12,GREEN)
c.setStrokeColor(HexColor('#A2BEB0'));c.line(W/2,H-346,W/2,H-372)
rect(M,372,CONTENT,191,PALE_BLUE,radius=8)
center(388,'스텔스인터렉티브의 총괄 아래 분야별 실행',12,color=MUTED)
partner_w=(CONTENT-48)/2
for x,title,body in [(M+16,'제조업 파트너','공정·설비 분석\n현장 적용과 검증'),(M+32+partner_w,'솔루션 회사','제조·물류·안전·업무\n솔루션과 기술 구현')]:
    rect(x,422,partner_w,120,'#FFFFFF',radius=6)
    txt(x+16,439,title,17,True)
    para(x+16,475,body,partner_w-32,12.5,leading=21)
txt(M,607,'구축은 이렇게 진행합니다.',17,True)
for i,(title,detail) in enumerate([('현장 진단','문제·데이터 확인'),('범위 설계','기능·연계 정의'),('우선 검증','핵심 기능 검증'),('구축·운영','교육·운영 개선')]):
    x=M+i*(CONTENT/4)
    txt(x,649,title,13,True,ACCENT)
    para(x,677,detail,CONTENT/4-12,11.5,leading=18)
para(M,751,'참여 파트너와 수행 범위는 프로젝트에 맞춰 구성합니다.',CONTENT,11,MUTED)
footer(2)

# 3. All six solutions on one page, with linked visual examples.
header('MANUFACTURING SOLUTIONS','제조현장에 필요한 6대 솔루션','화면은 가상 데이터로 구성한 솔루션 예시입니다.')
solutions=[
    ('mes-wms','MES · WMS','작업지시·실적과 LOT·재고·출하 연결'),
    ('big-data','Big Data Platform','PLC·MES 수집, Hadoop/HDFS 저장·분석'),
    ('safety','안전환경 솔루션','모바일 점검·개선조치·환경 기록 관리'),
    ('groupware','그룹웨어·전자증빙','품의·전자증빙·결재와 ERP 업무 연계'),
    ('vision-ai','Vision AI','물류 인식·OCR 및 제품 불량 후보 검출'),
    ('digital-twin','3D 시뮬레이션·디지털트윈','3D 가상 조건 비교와 현장 데이터 연결'),
]
gap=12;cw=(CONTENT-gap)/2;ch=194
for i,(key,title,detail) in enumerate(solutions):
    x=M+(i%2)*(cw+gap);y=185+(i//2)*(ch+gap)
    rect(x,y,cw,ch,'#FFFFFF',LINE,6)
    txt(x+10,y+12,title,14,True)
    image(BASE/'research/solution_images_20261204'/f'{key}.jpg',x+10,y+36,cw-20,110)
    para(x+10,y+155,detail,cw-20,10.8,MUTED,15)
    c.linkURL(SITE+'#experience/'+key,(x,H-y-ch,x+cw,H-y),relative=0)
footer(3)

# 4. Closing page
rect(0,0,W,H,'#F3F6F8')
logo_h=42;brand((W-logo_h*830/154)/2,138,logo_h)
center(287,'감사합니다.',36,True)
center(364,'우리 공장에 필요한',22,True)
center(399,'솔루션부터 이야기해 주세요.',22,True)
center(463,'min@stealthinteractive.co.kr',15,color=MUTED)
button_w=240;button_x=(W-button_w)/2
rect(button_x,512,button_w,45,PALE_GREEN,'#BDD7C9',7)
center(526,'솔루션 화면 체험하기',13.5,True,GREEN)
c.linkURL(SITE,(button_x,H-557,button_x+button_w,H-512),relative=0)
qr_code(SITE,(W-94)/2,587,94)
center(702,'www.stealthinteractive.co.kr/sfax',11.5,color=ACCENT)
c.linkURL(SITE,(130,H-724,W-130,H-696),relative=0)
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
