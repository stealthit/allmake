'use strict';
import {createSolutionDialog} from './solution-dialog.mjs?v=20261204';
const $=s=>document.querySelector(s);
const demoDialog=$('#solution-dialog');
const tabs=[...document.querySelectorAll('[data-demo]')];
const stages={
production:{name:'MES 생산·설비 통합 현황',desc:'PLC 데이터 수집 · 공정 이력 · 현장 모니터링',nav:['라인 현황','설비 이력','공정 추이','알람 관리'],integrations:'PLC · 센서 · Data Lake · HMI · 기존 MES / ERP'},
warehouse:{name:'WMS 물류·재고 위치 관리',desc:'영상·OCR 이벤트를 재고 위치와 작업 이력으로 연결',nav:['재고 맵','입고 이력','이동 추적','출하 지시'],integrations:'CCTV · PTZ / OCR · 크레인 · 지게차 · WMS / MES'},
quality:{name:'Vision AI 물류·불량 검출',desc:'라벨·표면 검사 샘플과 LOT 이력을 확인하는 체험용 예시',nav:['검사 현황','판정 검토','LOT 이력','품질 분석'],integrations:'검사 카메라 · 측정기 · QMS · MES · LOT 이력'},
safety:{name:'안전환경·점검 관리',desc:'점검·환경 기록과 개선조치 이력을 함께 확인',nav:['현장 점검','개선 조치','교육 이력','사업장 현황'],integrations:'모바일 점검 · 사진 기록 · 교육 · SHE · 현장 알림'},
twin:{name:'공정 조건 비교 워크스페이스',desc:'조건을 바꾸며 가상 결과를 비교하는 화면 예시',nav:['조건 비교','공정 모델','품질 분석','해석 이력'],integrations:'3D 설비 형상 · CFD · FNO 대리모델 · MES / QMS'}
};
let activeDemo='production',productionMode='normal',qualityMode='normal';
let warehouseItems=[
{pos:'A-01',lot:'COIL-2601',state:'출하 대기',type:'냉연 코일',time:'09:42',loc:'A열 1번 1단'},
{pos:'A-02',lot:'COIL-2602',state:'재고',type:'도금 코일',time:'10:15',loc:'A열 2번 1단'},
{pos:'A-03',lot:'COIL-2603',state:'검사 대기',type:'냉연 코일',time:'10:28',loc:'A열 3번 1단'},
{pos:'A-04',lot:null,state:'빈 위치',type:'-',time:'-',loc:'A열 4번 1단'},
{pos:'B-01',lot:'COIL-2604',state:'재고',type:'도금 코일',time:'11:02',loc:'B열 1번 1단'},
{pos:'B-02',lot:'COIL-2605',state:'재고',type:'냉연 코일',time:'11:30',loc:'B열 2번 1단'},
{pos:'B-03',lot:null,state:'빈 위치',type:'-',time:'-',loc:'B열 3번 1단'},
{pos:'B-04',lot:'COIL-2606',state:'재고',type:'도금 코일',time:'11:43',loc:'B열 4번 1단'}];
let selectedRack='A-01',warehouseTick=0;
const safetyState=[true,false,false];
const titlebar=(key)=>'<div class="demo-titlebar"><div><h3>'+stages[key].name+'</h3><p>'+stages[key].desc+'</p></div><span class="sample-pill">체험용 예시</span></div>';
const metric=(label,value,unit,meta='')=>'<div class="metric"><label>'+label+'</label><strong>'+value+'<small>'+unit+'</small></strong>'+(meta?'<span class="meta">'+meta+'</span>':'')+'</div>';
const iconMachine='<svg viewBox="0 0 50 40" aria-hidden="true"><path d="M5 30V10h24v20M29 17h15v13M2 33h46M12 16h10M12 22h10M35 23h4" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
function production(){
 const warn=productionMode==='alert';
 return titlebar('production')+manufacturingSwitch('production')+'<div class="demo-control" aria-label="생산 시나리오"><button class="'+(!warn?'active':'')+'" data-production="normal">정상 가동 예시</button><button class="'+(warn?'active':'')+'" data-production="alert">공정 이상 예시</button></div><div class="metrics">'+metric('라인 가동률',warn?'86.3':'94.2','%','가상 라인 A')+metric('생산 실적',warn?'1,128':'1,284','개','당일 예시 집계')+metric('확인할 알람',warn?'2':'0','건','시나리오에 따른 값')+'</div><div class="demo-two-col"><div class="demo-box"><h4>공정 온도 추이 <span style="color:#596d61;font-weight:400">· 예시</span></h4><svg class="trend-chart" viewBox="0 0 500 150" role="img" aria-label="가상 공정 온도 변화 그래프"><path d="M0 20H500M0 60H500M0 100H500M0 140H500" class="chart-grid"/><path d="'+(warn?'M0 107 40 98 80 108 120 94 160 103 200 92 240 100 280 86 320 78 360 48 400 26 440 12 500 8':'M0 107 40 98 80 108 120 94 160 103 200 92 240 100 280 86 320 98 360 91 400 104 440 93 500 97')+'" class="chart-line"/><path d="M0 42H500" stroke="#e7a98a" stroke-dasharray="5 5" stroke-width="1"/></svg><div class="axis-labels"><span>09:00</span><span>09:15</span><span>09:30</span><span>09:45</span><span>10:00</span></div><div class="equipment-row"><div class="equipment">'+iconMachine+'소재 투입<br><span class="status-label">정상</span></div><div class="equipment '+(warn?'alert':'')+'">'+iconMachine+'열처리 구간<br><span class="status-label '+(warn?'warning':'')+'">'+(warn?'확인 필요':'정상')+'</span></div><div class="equipment">'+iconMachine+'후처리 구간<br><span class="status-label">정상</span></div></div></div><div class="demo-box"><h4>운영 이벤트</h4><div class="event-row"><i class="event-dot '+(warn?'warn':'')+'"></i><div>'+(warn?'열처리 온도 기준 범위 이탈':'설비 데이터 수집 상태 정상')+'<span>10:02 · 가상 이벤트</span></div></div><div class="event-row"><i class="event-dot '+(warn?'warn':'')+'"></i><div>'+(warn?'관련 LOT·조건 이력 확인 요청':'작업지시 LOT-2608 생산 중')+'<span>10:01 · 가상 이벤트</span></div></div><div class="event-row"><i class="event-dot"></i><div>작업 교대 기록 반영<span>10:00 · 가상 이벤트</span></div></div><p>공정 조건과 이상 이력을 같은 시간축에서 살펴보는 운영 흐름입니다.</p></div></div>';
}
let warehouseScene=null,warehouseScenePromise=null;
function warehouse(){
 return titlebar('warehouse')+manufacturingSwitch('warehouse')+'<div class="rack-filters"><label class="inventory-search"><span aria-hidden="true">⌕</span><input id="lot-search" aria-label="예시 LOT 검색" placeholder="LOT · 위치 · 품목 검색"></label><button class="small-button" id="arrival-demo"><span aria-hidden="true">＋</span> 입고 이벤트 시연</button></div><p id="inventory-search-status" class="inventory-search-status" role="status" aria-live="polite" aria-atomic="true"></p><div class="rack-layout"><div class="warehouse-floor"><div class="floor-header"><span><b>WAREHOUSE</b> · 가상 원판창고</span><span id="rack-count"></span></div><div id="warehouse-scene" class="warehouse-scene"><p class="scene-fallback">3D 창고 보기를 준비하고 있습니다. 아래 목록에서도 위치를 선택할 수 있습니다.</p><div class="scene-caption"><span>SPATIAL INVENTORY</span><small>가상 구조 · 시연 데이터</small></div><div class="scene-tools" aria-label="3D 보기 조절"><button data-scene-control="rotate" aria-label="창고 시점 회전">↻</button><button data-scene-control="out" aria-label="창고 보기 축소">−</button><button data-scene-control="in" aria-label="창고 보기 확대">＋</button><button data-scene-control="reset" aria-label="창고 시점 초기화">⌂</button></div></div><div class="floor-legend"><span><i></i> 선택한 위치</span><span><i></i> 재고 보관</span><span><i></i> 빈 위치</span><small>위치 선택 · 드래그로 회전</small></div></div><aside class="inventory-detail"><span class="tiny-label">SELECTED INVENTORY</span><div id="rack-details" aria-live="polite"></div><div class="inventory-event"><span class="tiny-label">EVENT LOG · SAMPLE</span><p id="arrival-message" aria-live="polite">09:42 · 출하 대기 상태 기록<br>가상 이벤트의 위치·LOT·이력을 확인하세요.</p></div></aside></div><div class="inventory-bottom"><h4>위치별 재고 <span><b id="inventory-number">6</b> / 8</span></h4><div class="inventory-list" id="racks" aria-label="위치별 가상 재고"></div></div>';
}
function renderRacks(){
 const restoreFocus=document.activeElement?.closest('#racks')?.contains(document.activeElement)?document.activeElement.dataset.rack:null;
 const filter=($('#lot-search')?.value||'').trim().toUpperCase();
 const matches=warehouseItems.filter(x=>((x.lot||'')+x.pos+x.type).toUpperCase().includes(filter));
 const status=$('#inventory-search-status');
 status.textContent=filter?(matches.length?'검색 결과 '+matches.length+'건 · 일치하는 위치를 강조했습니다.':'검색 결과 0건 · 일치하는 LOT·위치·품목이 없습니다. 검색어를 지우면 전체 위치를 확인할 수 있습니다.'):'';
 status.hidden=!filter;
 status.classList.toggle('no-results',Boolean(filter&&!matches.length));

 $('#racks').innerHTML=warehouseItems.map(x=>'<button class="inventory-row '+(!x.lot?'empty ':'')+(selectedRack===x.pos?'selected ':'')+((filter&&!((x.lot||'')+x.pos+x.type).toUpperCase().includes(filter))?'dim':'')+'" data-rack="'+x.pos+'" aria-label="'+x.pos+' '+(x.lot||'빈 위치')+'" aria-pressed="'+(selectedRack===x.pos)+'"><span class="inventory-position">'+x.pos+'</span><span class="inventory-lot">'+(x.lot||'비어 있음')+'</span><span class="inventory-state">'+x.state+'</span></button>').join('');
 const item=warehouseItems.find(x=>x.pos===selectedRack);
 $('#rack-details').innerHTML='<h4 class="selected-position">'+item.pos+'<span>'+item.state+'</span></h4><strong class="selected-lot">'+(item.lot||'입고 가능 위치')+'</strong><dl class="detail-kv"><dt>품목</dt><dd>'+item.type+'</dd><dt>적치 위치</dt><dd>'+item.loc+'</dd><dt>기록 시각</dt><dd>'+item.time+'</dd><dt>연계 대상</dt><dd>WMS · 작업지시</dd></dl><div class="inventory-status">'+(item.lot?'위치·LOT 이력 연결':'다음 입고 이벤트에 사용')+'</div>';
 const count=warehouseItems.filter(x=>x.lot).length;
 $('#rack-count').textContent=count+' / 8 위치 사용';
 $('#inventory-number').textContent=String(count);
 if(restoreFocus)$('#racks [data-rack="'+restoreFocus+'"]').focus({preventScroll:true});
 const host=$('#warehouse-scene');
 if(warehouseScene)warehouseScene.render(host,warehouseItems,selectedRack,filter);
 else{
  warehouseScenePromise ||= import('./warehouse-scene.js?v=20261203');
  warehouseScenePromise.then(scene=>{warehouseScene=scene;if(activeDemo==='warehouse'&&host.isConnected&&demoDialog.open)scene.render(host,warehouseItems,selectedRack,($('#lot-search')?.value||'').trim().toUpperCase());}).catch(()=>{if(host.isConnected)host.querySelector('.scene-fallback').textContent='3D 보기를 불러오지 못했습니다. 위치 목록에서 재고를 확인하세요.';});
 }
}
document.addEventListener('warehouse-select',e=>{if(activeDemo==='warehouse'){selectedRack=e.detail;renderRacks();}});
function quality(){
 const alert=qualityMode!=='normal';
 const path=qualityMode==='scratch'?'<path d="M180 62 192 112 185 141" fill="none" stroke="#d8f1f9" stroke-width="3"/><rect x="162" y="45" width="56" height="117" rx="3" fill="none" stroke="#ff8854" stroke-width="2"/><text x="222" y="57" font-size="11" fill="#ffac82">표면 확인</text>':qualityMode==='label'?'<rect x="237" y="106" width="77" height="53" rx="2" fill="none" stroke="#ff8854" stroke-width="2" stroke-dasharray="5 4"/><text x="238" y="97" font-size="11" fill="#ffac82">라벨 확인</text>':'<rect x="112" y="38" width="222" height="137" rx="4" fill="none" stroke="#7bc8ad" stroke-width="2"/><rect x="244" y="112" width="57" height="32" rx="2" fill="#d5e0e9"/><path d="M250 118h44M250 125h34M250 133h40" stroke="#35546d" stroke-width="2"/>';
 return titlebar('quality')+'<div class="demo-control" aria-label="검사 샘플 선택"><button data-quality="normal" class="'+(!alert?'active':'')+'">정상 샘플</button><button data-quality="scratch" class="'+(qualityMode==='scratch'?'active':'')+'">표면 흠집 샘플</button><button data-quality="label" class="'+(qualityMode==='label'?'active':'')+'">라벨 누락 샘플</button></div><div class="demo-two-col"><div class="inspection-visual"><span class="vision-label">INSPECTION VIEW · SAMPLE</span><svg viewBox="0 0 450 215" role="img" aria-label="가상 금속판 검사 예시"><defs><linearGradient id="metal" x1="0" x2="1"><stop stop-color="#57718a"/><stop offset=".4" stop-color="#a0b3c5"/><stop offset=".7" stop-color="#7089a0"/><stop offset="1" stop-color="#c5d1dd"/></linearGradient></defs><path d="M60 190H395M60 170H395" stroke="#36506a"/><rect x="123" y="48" width="200" height="117" rx="5" fill="url(#metal)"/>'+path+'</svg></div><div class="demo-box"><h4>검사 결과 예시</h4><span class="status-label '+(alert?'warning':'')+'">'+(alert?'작업자 확인':'기준 샘플')+'</span><p class="inspection-result">'+(qualityMode==='scratch'?'표면 흠집 확인 대상':qualityMode==='label'?'라벨 누락 확인 대상':'검사 항목 적합 예시')+'</p><dl class="detail-kv"><dt>LOT</dt><dd>PLATE-2608</dd><dt>검사 항목</dt><dd>'+(qualityMode==='label'?'라벨 유무':'표면 외관')+'</dd><dt>후속 조치</dt><dd>'+(alert?'확인·판정 이력 기록':'공정 이력 연결')+'</dd></dl></div></div><div class="quality-notice">샘플 선택에 따라 미리 구성된 화면을 보여줍니다. 실제 이미지 분석이나 AI 판정 결과가 아닙니다. 실제 적용은 결함 정의·학습 데이터·검사 조건을 검토합니다.</div>';
}
function safetyBase(){
 const count=safetyState.filter(Boolean).length;
 return titlebar('safety')+'<div class="metrics">'+metric('오늘의 점검','3','항목','가상 점검표')+metric('완료한 점검','<span id="safety-count">'+count+'</span>','항목','직접 체크해 보세요')+metric('개선조치 예시','1','건','작업장 확인 필요')+'</div><div class="demo-two-col"><div class="demo-box"><h4>작업 전 안전점검</h4><ul class="safety-list">'+['비상 정지 장치 점검','작업 구역 통로 확보','보호구·작업 허가 확인'].map((x,i)=>'<li><label><input type="checkbox" data-safety="'+i+'" '+(safetyState[i]?'checked':'')+'><span>'+x+'</span></label><small>가상 A 사업장 · 담당자 점검</small></li>').join('')+'</ul><div class="progress-track"><span id="safety-progress" style="width:'+(count/3*100)+'%"></span></div></div><div class="demo-box"><h4>미조치 사항 예시</h4><span class="status-label warning">조치 확인 필요</span><p><strong>출하 통로 적치물 정리</strong><br>현장 사진과 점검 결과를 함께 기록하고 담당자·기한·완료 여부를 추적합니다.</p><div class="event-row"><i class="event-dot warn"></i><div>가상 점검 결과 등록<span>오늘 09:10</span></div></div><div class="event-row"><i class="event-dot"></i><div>개선조치 담당 배정<span>오늘 09:20</span></div></div></div></div>';
}
function twin(){return titlebar('twin')+'<div class="demo-two-col"><div class="demo-box"><h4>조건별 분포 비교 · 개념 시연</h4><div class="heatmap" id="heatmap" role="img" aria-label="공정 조건에 따라 변하는 가상 분포도"></div><div class="axis-labels" style="margin-top:9px"><span>입구</span><span>중앙</span><span>출구</span></div><p class="sim-note">슬라이더에 반응하는 간단한 예시 분포입니다. 실제 CFD·FNO 해석값이나 공정 성능 예측이 아닙니다.</p></div><div class="demo-box"><h4>가상 조건 바꾸기</h4><div class="slider-field"><label for="sim-speed">라인 속도 <b><span id="speed-val">100</span> m/min</b></label><input type="range" min="60" max="140" value="100" id="sim-speed"></div><div class="slider-field"><label for="sim-current">전류 조건 <b><span id="current-val">80</span> %</b></label><input type="range" min="40" max="100" value="80" id="sim-current"></div><span class="tiny-label">조건 비교용 예시 지수</span><div class="twin-score" id="twin-score"></div><p id="twin-result" style="font-size:.76rem"></p></div></div><div class="quality-notice">실제 공정에서는 설비 형상·재료·물리 조건과 검증 데이터로 모델을 구성하고, 현장 Trial과 비교해 적용 범위를 확인합니다.</div>';}
function updateTwin(){
 const speed=Number($('#sim-speed').value),current=Number($('#sim-current').value);
 $('#speed-val').textContent=speed;$('#current-val').textContent=current;
 const deviation=Math.round(Math.abs(speed-98)*.6+Math.abs(current-76)*.9+12);
 $('#twin-score').textContent=deviation+' / 100';
 $('#twin-result').textContent='현재 선택 조건을 반영한 가상 편차 지수입니다. 낮은 값은 시연상 분포 편차가 작은 상태를 나타냅니다.';
 $('#heatmap').innerHTML=Array.from({length:96},(_,i)=>{const row=Math.floor(i/16),col=i%16;const intensity=Math.min(1,Math.max(0,.18+col/23+Math.abs(row-2.5)*.05+(current-76)*.007+(speed-98)*.002));const hue=220-intensity*205;return '<i style="background:hsl('+hue+',60%,'+(40+intensity*15)+'%)"></i>';}).join('');
}

function manufacturingSwitch(key){
 return '<div class="manufacturing-switch" role="group" aria-label="제조·물류 화면 선택"><button data-workspace="production" aria-pressed="'+(key==='production')+'">MES 생산 현황</button><button data-workspace="warehouse" aria-pressed="'+(key==='warehouse')+'">WMS 물류·재고</button></div>';
}
stages.bigdata={name:'제조 빅데이터 플랫폼',desc:'수집·정제·저장·분석으로 연결하는 가상 데이터 흐름',nav:['수집 현황','정합성 점검','데이터 저장','분석 조회'],integrations:'PLC · 센서 · MES / QMS · Hadoop / HDFS · 분석 대시보드'};
stages.groupware={name:'그룹웨어·전자증빙',desc:'증빙과 검토·승인 이력을 연결하는 업무 흐름 예시',nav:['결재함','전자증빙','ERP 연계','처리 이력'],integrations:'부서·직급별 결재선 · 전자증빙 · ERP · 사용자 권한'};
let dataScope='all',groupMode='expense',groupReviewed=false;
function demoTable(headers,rows,caption='가상 데이터 · 업무 화면 예시'){
 return '<div class="demo-table-wrap"><table class="demo-table"><caption>'+caption+'</caption><thead><tr>'+headers.map(x=>'<th scope="col">'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
}
function bigdata(){
 const line=dataScope==='line',rows=line?[['PLC · LINE-A','시각·단위','적재 완료']]:[['PLC · LINE-A','시각·단위','적재 완료'],['MES · LOT','LOT 키','정합성 검토'],['QMS · 검사','누락·중복','확인 필요']];
 return titlebar('bigdata')+'<div class="demo-control" aria-label="데이터 조회 범위"><button data-data-scope="all" class="'+(!line?'active':'')+'">전체 수집원</button><button data-data-scope="line" class="'+(line?'active':'')+'">LINE-A 설비</button></div><div class="data-flow"><span>PLC · MES · 센서</span><span>수집·정제</span><span>HDFS 등 저장소</span><span>분석·대시보드</span></div><div class="metrics">'+metric('조회 중인 수집원',line?'1':'3','개','가상 연결 구성')+metric('분석 기준','LOT','키','시각·품목과 함께 연결')+metric('확인할 항목',line?'0':'2','개','샘플 정합성 이슈')+'</div><div class="demo-box"><h4>수집·정합성 확인 목록</h4>'+demoTable(['데이터 원천','확인 기준','상태'],rows)+'</div><div class="quality-notice">수집·저장 구조를 설명하는 체험용 예시입니다. 실제 Hadoop 작업이나 설비 데이터와 연결되어 있지 않습니다. 수집 주기·저장 방식·분석 범위는 현장별로 설계합니다.</div>';
}
function groupware(){
 const purchase=groupMode==='purchase',title=purchase?'설비 부품 구매 품의':'지출 결의 · 전자증빙 확인';
 return titlebar('groupware')+'<div class="demo-control" aria-label="결재 예시 선택"><button data-groupware="expense" class="'+(!purchase?'active':'')+'">전자증빙 예시</button><button data-groupware="purchase" class="'+(purchase?'active':'')+'">구매 품의 예시</button></div><div class="demo-two-col"><div class="demo-box"><h4>검토할 문서</h4>'+demoTable(['문서','단계'],[['설비 부품 구매','부서 검토'],['지출 결의','증빙 확인'],['구매 품의','후속 연계']])+'</div><div class="demo-box"><h4>'+title+'</h4><div class="approval-steps"><span>작성자</span><span>부서 검토</span><span>승인 담당</span><span>ERP 대사</span></div><p>'+(purchase?'부품 규격과 요청 자료를 확인하고 조직별 결재 규칙에 따라 검토하는 흐름입니다.':'요청 문서와 첨부 증빙을 함께 확인하고 승인 결과를 후속 업무에 연결하는 흐름입니다.')+'</p><div class="review-state" id="approval-state" role="status">'+(groupReviewed?'검토 완료 · 후속 연계 확인 예시':'검토 대기 · 자료 확인 예시')+'</div><button class="small-button" id="approval-review">'+(groupReviewed?'검토 대기 예시로 복원':'검토 완료 예시 보기')+'</button></div></div><div class="quality-notice">가상 문서의 상태를 바꾸는 화면 예시입니다. 실제 결재·지출 승인이나 전자증빙 조회·ERP 전송은 수행하지 않습니다.</div>';
}
function safety(){
 return safetyBase()+'<div class="demo-box environment-records"><h4>환경 관리 기록 예시</h4>'+demoTable(['관리 항목','담당','확인 상태'],[['환경 측정 자료','환경 담당','자료 확인'],['정기 관리 일정','사업장 담당','일정 예정'],['교육·점검 기록','안전 담당','이력 확인']])+'</div>';
}

const renderers={production,warehouse,quality,safety,bigdata,groupware,twin};
function renderDemo(key,focus=false){
 warehouseScene?.dispose();
 activeDemo=key;
 const tabKey=key==='warehouse'?'production':key;
 $('#demo-dialog-title').textContent=stages[key].name+' · 체험용 예시';
 $('#demo-stage').dataset.view=key;
 $('.demo-shell').dataset.view=key;
 $('#demo-stage').dataset.state=key==='production'?productionMode:'normal';
 tabs.forEach(t=>{const selected=t.dataset.demo===tabKey;t.setAttribute('aria-selected',String(selected));t.tabIndex=selected?0:-1;});
 $('#demo-stage').setAttribute('aria-labelledby','tab-'+tabKey);
 $('#demo-stage').innerHTML=renderers[key]();
 $('#demo-side-nav').innerHTML=stages[key].nav.map((x,i)=>'<span class="side-nav-item '+(!i?'active':'')+'">'+x+'</span>').join('');
 $('#demo-integration').textContent=stages[key].integrations;
 if(key==='warehouse')renderRacks();
 if(key==='twin')updateTwin();
 if(focus)$('#tab-'+tabKey).focus();
}
const solutionDialog=createSolutionDialog({
 dialog:demoDialog,
 validKeys:Object.keys(renderers),
 render:renderDemo,
 setPageLock:locked=>document.documentElement.classList.toggle('demo-is-open',locked),
 onClose:()=>warehouseScene?.dispose(),
});
document.addEventListener('click',e=>{
 if(e.target.closest('[data-close-demo]'))solutionDialog.close();
 const workspace=e.target.closest('[data-workspace]');if(workspace){const key=workspace.dataset.workspace;renderDemo(key);$('[data-workspace="'+key+'"]').focus({preventScroll:true});}
 const scope=e.target.closest('[data-data-scope]');if(scope){dataScope=scope.dataset.dataScope;renderDemo('bigdata');$('[data-data-scope="'+dataScope+'"]').focus({preventScroll:true});}
 const group=e.target.closest('[data-groupware]');if(group){groupMode=group.dataset.groupware;groupReviewed=false;renderDemo('groupware');$('[data-groupware="'+groupMode+'"]').focus({preventScroll:true});}
 if(e.target.closest('#approval-review')){groupReviewed=!groupReviewed;renderDemo('groupware');$('#approval-review').focus({preventScroll:true});}

 const sceneControl=e.target.closest('[data-scene-control]');if(sceneControl)warehouseScene?.control(sceneControl.dataset.sceneControl);
 const tab=e.target.closest('[data-demo]');if(tab)renderDemo(tab.dataset.demo);
 const jump=e.target.closest('[data-open-demo]');if(jump){e.preventDefault();const returnTo=jump.closest('#navigation')&&$('.menu-toggle').getAttribute('aria-expanded')==='true'?$('.menu-toggle'):jump;solutionDialog.open(jump.dataset.openDemo,returnTo);$('#navigation').classList.remove('open');$('.menu-toggle').setAttribute('aria-expanded','false');$('.menu-toggle').setAttribute('aria-label','메뉴 열기');}
 const prod=e.target.closest('[data-production]');if(prod){productionMode=prod.dataset.production;renderDemo('production');$('[data-production="'+productionMode+'"]').focus({preventScroll:true});}
 const qual=e.target.closest('[data-quality]');if(qual){qualityMode=qual.dataset.quality;renderDemo('quality');$('[data-quality="'+qualityMode+'"]').focus({preventScroll:true});}
 const rack=e.target.closest('[data-rack]');if(rack){selectedRack=rack.dataset.rack;renderRacks();}
 if(e.target.closest('#arrival-demo')){
  const target=warehouseItems.find(x=>!x.lot);
  if(target){warehouseTick++;target.lot='COIL-'+(2606+warehouseTick);target.state='입고 완료';target.type='신규 코일(예시)';target.time='12:0'+warehouseTick;selectedRack=target.pos;renderRacks();$('#arrival-message').textContent=target.lot+' 입고 이벤트를 '+target.pos+' 위치에 기록했습니다. (시연)';}
  else{$('#arrival-message').textContent='모든 가상 위치가 사용 중입니다. 다른 위치를 눌러 재고를 확인해 보세요.';}
 }
});
$('.demo-tabs').addEventListener('keydown',e=>{
 if(!['ArrowRight','ArrowLeft','Home','End'].includes(e.key))return;
 e.preventDefault();let index=tabs.findIndex(t=>t.dataset.demo===(activeDemo==='warehouse'?'production':activeDemo));
 if(e.key==='ArrowRight')index=(index+1)%tabs.length;
 if(e.key==='ArrowLeft')index=(index-1+tabs.length)%tabs.length;
 if(e.key==='Home')index=0;if(e.key==='End')index=tabs.length-1;
 renderDemo(tabs[index].dataset.demo,true);
});
document.addEventListener('input',e=>{
 if(e.target.id==='lot-search')renderRacks();
 if(e.target.id==='sim-speed'||e.target.id==='sim-current')updateTwin();
});
document.addEventListener('change',e=>{
 if(e.target.matches('[data-safety]')){safetyState[Number(e.target.dataset.safety)]=e.target.checked;const n=safetyState.filter(Boolean).length;$('#safety-count').textContent=n;$('#safety-progress').style.width=n/3*100+'%';}
});
$('.menu-toggle').addEventListener('click',()=>{
 const isOpen=$('.menu-toggle').getAttribute('aria-expanded')!=='true';
 $('.menu-toggle').setAttribute('aria-expanded',String(isOpen));
 $('.menu-toggle').setAttribute('aria-label',isOpen?'메뉴 닫기':'메뉴 열기');
 $('#navigation').classList.toggle('open',isOpen);
});
document.querySelectorAll('.site-header a').forEach(a=>a.addEventListener('click',()=>{$('#navigation').classList.remove('open');$('.menu-toggle').setAttribute('aria-expanded','false');$('.menu-toggle').setAttribute('aria-label','메뉴 열기');}));

// The inquiry stays on the page until a validated mail draft is requested.
const inquiryForm=$('#project-inquiry-form');
const inquiryFields=[...inquiryForm.querySelectorAll('input,textarea')];
function updateInquiryDraft(){
 const value=id=>$(id).value.trim();
 const company=value('#inquiry-company'),name=value('#inquiry-name'),email=value('#inquiry-email'),phone=value('#inquiry-phone'),message=value('#inquiry-message');
 const industry=value('#inquiry-industry'),system=value('#inquiry-system');
 const needs=[...inquiryForm.querySelectorAll('input[name="inquiry-needs"]:checked')].map(field=>field.value);
 const body=['[SMART FACTORY AX 프로젝트 상담 요청]','','회사명: '+company,'담당자: '+name,'이메일: '+email,'연락처: '+(phone||'미입력'),'','제조현장과 관심 과제','업종: '+(industry||'상담 후 결정'),'현재 시스템: '+(system||'상담 후 확인'),'관심 과제: '+(needs.join(', ')||'상담 후 결정'),'','상담 내용',message,'','STEALTH INTERACTIVE · 제조 솔루션 상담'].join('\n');
 inquiryForm.action='mailto:min@stealthinteractive.co.kr,bryan@ctr-it.com?subject='+encodeURIComponent('[SMART FACTORY AX] '+(company||'프로젝트')+' 상담 요청')+'&body='+encodeURIComponent(body);
}
inquiryForm.addEventListener('input',e=>{
 if(e.target.matches('input,textarea,select'))e.target.setCustomValidity('');
 $('#inquiry-status').textContent='';
 updateInquiryDraft();
});
inquiryForm.addEventListener('change',updateInquiryDraft);
inquiryForm.addEventListener('submit',e=>{
 e.preventDefault();
 inquiryFields.forEach(field=>field.setCustomValidity(field.required&&!field.value.trim()?'내용을 입력해 주세요.':''));
 if(!inquiryForm.reportValidity())return;
 updateInquiryDraft();
 $('#inquiry-status').textContent='메일 앱에서 수신처와 입력 내용을 확인한 뒤 발송해 주세요.';
 window.location.href=inquiryForm.action;
});
updateInquiryDraft();

renderDemo('production');
const defaultDemoInvoker=()=>matchMedia('(max-width:760px)').matches?$('.menu-toggle'):$('.nav-demo');
if(location.hash==='#experience')solutionDialog.open('production',defaultDemoInvoker());
window.addEventListener('hashchange',()=>{if(location.hash==='#experience')solutionDialog.open('production',defaultDemoInvoker());});
