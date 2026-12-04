const asset = id => '/sfax/assets/solution-examples/' + id + '.webp';
// Coordinates refer to the original, unchanged preview image (percent).
export const sampleDefinitions = {
  production:{id:'mes-wms',title:'Manufacturing Operations · MES / WMS',accent:'#21734c',regions:[
    ['line','생산라인',10,22,68,42],['orders','작업지시',10,66,32,30],['trace','LOT 이력',42.5,66,24,30],['inventory','재고 위치',67,66,32,30]]},
  bigdata:{id:'big-data',title:'Manufacturing Data Platform',accent:'#137d85',regions:[
    ['sources','데이터 원천',13.5,7.5,39,13],['pipeline','수집 파이프라인',13.5,22,85,15],['analysis','공정 추이·품질',13.5,39,85,30],['jobs','작업 실행 이력',13.5,70.5,40,27.5]]},
  safety:{id:'safety',title:'Safety & Environment',accent:'#287153',regions:[
    ['map','사업장 맵',.5,14,33.5,30],['checks','점검 작업',34.5,14,33.5,60],['risks','위험요소·조치',68.5,14,31,60],['environment','환경 모니터링',.5,45,33.5,29]]},
  groupware:{id:'groupware',title:'Work & Approvals',accent:'#6250ae',regions:[
    ['inbox','결재함',12.5,10,30,86],['invoice','전자증빙',43.5,24,27,38],['approval','결재 경로·승인',71.5,24,28,15],['history','승인 이력',71.5,63,28,30]]},
  quality:{id:'vision-ai',title:'Vision Inspection',accent:'#793bb4',regions:[
    ['inspection','검사 이미지',13.5,8,57.5,53],['confirmation','작업자 판정',71.5,27,28,22],['coils','코일 인식',71.5,50,28,24],['events','검사·LOT 이력',13.5,75.5,86,23]]},
  twin:{id:'digital-twin',title:'Process Simulation · Digital Twin',accent:'#1f7b80',regions:[
    ['model','설비 모델',13,13.5,60.5,53.5],['conditions','공정 조건',74,13.5,25,24.5],['compare','시나리오 비교',74,39,25,28],['profiles','온도·압력 추이',13,68,54,30]]},
};
for (const definition of Object.values(sampleDefinitions)) definition.image = asset(definition.id);

export const workOrders = [
  ['WO-100428','AX-100',1000,820,'In Process'],['WO-100429','AX-200',800,640,'In Process'],
  ['WO-100430','BX-110',1200,1200,'Completed'],['WO-100431','BX-120',600,120,'In Process'],['WO-100432','CX-300',1000,0,'Planned'],
];
const tasks=['Safety walkdown','Ventilation check','Waste storage inspection','Fire protection check','Chemical storage check','Air emission record','Wastewater record','Noise level check','Lighting / walkway check','Emergency equipment check','Recycling & waste tracking','Spill prevention check'];
const documents=[['invoice','Electronic Invoice Approval',1250000],['expense','Business Expense Reimbursement',340000],['purchase','Material Purchase (Plant)',4500000]];
const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const number = value => Number(value).toLocaleString('en-US');
const table = (heads,rows) => '<div class="sample-table-wrap"><table class="sample-table"><thead><tr>'+heads.map(x=>'<th scope="col">'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const button = (action,text) => '<button type="button" class="sample-action" data-sample-action="'+action+'">'+text+'</button>';
const select = (field,label,options,value) => '<label class="sample-select">'+label+'<select data-sample-field="'+field+'" id="sample-'+field+'">'+options.map(([v,t])=>'<option value="'+esc(v)+'" '+(v===String(value)?'selected':'')+'>'+esc(t)+'</option>').join('')+'</select></label>';

export function createSampleState(key) {
  if (!sampleDefinitions[key]) throw new Error('Unknown sample');
  return {key,region:null,activity:'',running:false,completed:false,orderFilter:'all',stockFilter:'all',raw:1120,wip:726,source:'all',runs:0,checked:[],riskClosed:false,document:'invoice',approvals:{invoice:'Pending',expense:'Pending',purchase:'In Review'},verdict:'NG',confirmed:false,temp:175,feed:60,speed:5};
}
export function visibleOrders(state) {
  return workOrders.map((row,i)=>i===0&&state.completed?[row[0],row[1],row[2],row[2],'Completed']:row).filter(row=>state.orderFilter==='all'||row[4]===state.orderFilter);
}
export function scenarioResults(state) {
  // A deterministic UI illustration, not a physical simulation.
  const delta=(state.temp-180)*1.32+(state.feed-60)*.04+(state.speed-5)*.8;
  return {average:184.2+delta,maximum:209.8+(state.temp-180)*1.34+(state.feed-60)*.04+(state.speed-5)*.8,residence:42+(state.temp-180)*.7+(60-state.feed)*.1+(5-state.speed)*.8,outlet:162.4+(state.temp-180)*1.1};
}
export function applySampleAction(state,action,value) {
  const s=structuredClone(state);
  if(action==='line-toggle'){s.running=!s.running;s.activity=s.running?'L05 Packing: Running · 5 / 5':'L05 Packing: Changeover · 4 / 5';}
  if(action==='order-complete'){s.completed=true;s.activity='WO-100428 · Completed · 1,000 / 1,000';}
  if(action==='stock-move'&&s.raw>=10){s.raw-=10;s.wip+=10;s.activity='WH-01 → WH-02 · 10 PAL 이동 반영';}
  if(action==='pipeline-run'){s.runs++;s.activity='ingest_plc → etl_to_hdfs → build_analytics · Success #'+s.runs;}
  if(action==='check-toggle'){
    const id=Number(value);if(Number.isInteger(id)&&id>=0&&id<tasks.length){s.checked=s.checked.includes(id)?s.checked.filter(x=>x!==id):[...s.checked,id];s.activity='Inspection Work Queue · '+s.checked.length+' / 12 Completed';}
  }
  if(action==='risk-close'){s.riskClosed=true;s.activity='Minor Leak at Pump Flange · Completed';}
  if(action==='approve'||action==='return'){s.approvals[s.document]=action==='approve'?'Approved':'Returned';s.activity=documents.find(x=>x[0]===s.document)[1]+' · '+s.approvals[s.document];}
  if(action==='confirm'){s.confirmed=true;s.activity='LOT L250117-0034 · '+s.verdict+' · 작업자 판정 기록';}
  return s;
}

function mesPanel(s) {
  if(s.region==='line')return '<p>L01 Cutting · L02 Machining · L03 Assembly · L04 Inspection · L05 Packing</p>'+table(['라인','화면의 상태','샘플 상태'],[['L01 Cutting','99%','Running'],['L02 Machining','96%','Running'],['L03 Assembly','98%','Running'],['L04 Inspection','97%','Running'],['L05 Packing','Changeover',s.running?'Running':'Changeover']])+button('line-toggle',s.running?'L05 교체 상태로 복원':'L05 가동 재개');
  if(s.region==='orders')return select('orderFilter','작업 상태',[['all','전체'],['In Process','In Process'],['Completed','Completed'],['Planned','Planned']],s.orderFilter)+table(['WO No.','Product','Qty (Plan)','Qty (Done)','Status'],visibleOrders(s).map(r=>[r[0],r[1],number(r[2]),number(r[3]),r[4]]))+button('order-complete','WO-100428 완료 처리');
  if(s.region==='trace')return '<p>LOT-2501-00437</p>'+table(['시간','LOT Traceability'],[['08:10','Receipt (WH-01)'],['08:25','Issue to Production'],['09:02','L01 Cutting'],['09:45','L02 Machining'],['11:18','L03 Assembly'],['13:40','L04 Inspection (In Process)'],['—',s.running?'L05 Packing (Running)':'L05 Packing (Changeover)']]);
  return select('stockFilter','재고 위치',[['all','전체 위치'],['WH-01','WH-01 (RM)'],['WH-02','WH-02 (WIP)'],['WH-03','WH-03 (FG)']],s.stockFilter)+table(['Location','Qty (PAL)'],[['WH-01',s.raw],['WH-02',s.wip],['WH-03',1000]].filter(r=>s.stockFilter==='all'||r[0]===s.stockFilter).map(r=>[r[0],number(r[1])]))+'<p>합계 '+number(s.raw+s.wip+1000)+' PAL</p>'+button('stock-move','WH-01에서 WH-02로 10 PAL 이동');
}
function dataPanel(s) {
  if(s.region==='sources')return select('source','데이터 원천',[['all','전체'],['PLC','PLC'],['MES','MES'],['Sensors','Sensors']],s.source)+table(['원천','상태'],['PLC','MES','Sensors'].filter(x=>s.source==='all'||s.source===x).map(x=>[x,'Online']));
  if(s.region==='pipeline'||s.region==='jobs')return '<p>PLC · MES · Sensors → Stream (Kafka) → HDFS (Hadoop) → Analytics (SQL / Spark)</p>'+table(['Job','Type','Status'],[['ingest_plc','Ingestion','Success'],['ingest_mes','Ingestion','Success'],['ingest_sensors','Ingestion','Success'],['etl_to_hdfs','ETL','Success'],['build_analytics','Analytics','Success']])+button('pipeline-run','파이프라인 샘플 실행')+'<p>추가 실행 '+s.runs+'회</p>';
  return table(['Data Quality','화면의 예시 값'],[['Overall','99.72%'],['Completeness','99.93%'],['Validity','99.71%'],['Consistency','99.48%'],['Uniqueness','99.76%'],['Timeliness','99.74%']])+'<p>공정 추이: Temp (°C) · Pressure (bar) · RPM (rpm). 화면에 표시된 가상 지표입니다.</p>';
}
function safetyPanel(s) {
  if(s.region==='checks')return '<div class="sample-checks">'+tasks.map((x,i)=>'<label><input type="checkbox" data-sample-check="'+i+'" '+(s.checked.includes(i)?'checked':'')+'><span>'+esc(x)+'</span><small>'+(s.checked.includes(i)?'Completed':i<7?'Pending':'Not Started')+'</small></label>').join('')+'</div>';
  if(s.region==='risks')return table(['Risk Issue','Status'],[['Minor Leak at Pump Flange',s.riskClosed?'Completed':'In Progress'],['Storage Label Update','Open'],['Ventilation Filter Replacement','Planned']])+button('risk-close','펌프 누수 조치 완료');
  if(s.region==='environment')return table(['Environmental Monitoring','Avg.'],[['Air · PM2.5','23.4 μg/m³'],['Water · COD','46.8 mg/L']])+'<p>Jan 20–Jan 26 · 화면의 가상 환경 측정 기록입니다.</p>';
  return table(['Factory Floor Map','점검 영역'],[['Receiving','입고'],['Machining','가공'],['Utilities','유틸리티'],['Production','생산'],['Assembly','조립'],['Warehouse','창고'],['Office','사무실']]);
}
function groupPanel(s) {
  const doc=documents.find(x=>x[0]===s.document);
  if(s.region==='inbox')return select('document','Approval Inbox',documents.map(x=>[x[0],x[1]]),s.document)+table(['Request','Amount','Status'],documents.map(x=>[x[1],number(x[2]),s.approvals[x[0]]]));
  if(s.region==='invoice'&&s.document!=='invoice')return table(['항목','값'],[['Request',doc[1]],['Amount',number(doc[2])],['Status',s.approvals[s.document]]]);
  if(s.region==='invoice')return '<p>'+esc(doc[1])+'</p>'+table(['항목','값'],[['Req. No.','AP-2025-0147'],['Invoice No.','INV-2501-0487'],['Issue Date','2025-01-22'],['Description','Manufacturing Parts (Batch A)'],['Total Amount',number(doc[2])],['Status',s.approvals[s.document]]]);
  if(s.region==='approval')return '<p>'+esc(doc[1])+'</p><div class="sample-steps"><span>Request</span><span>Review</span><span>'+esc(s.approvals[s.document])+'</span></div>'+button('approve','Approve · 샘플 승인')+button('return','Return · 샘플 반려');
  return table(['Date & Time','Action','Note'],[['2025-01-22 09:14','Requested','Approval request submitted'],['2025-01-22 09:18','Reviewed','Document and evidence checked'],['2025-01-22 09:30',s.approvals[s.document],s.activity?'샘플 조작 반영':'Awaiting approval']]);
}
function visionPanel(s) {
  if(s.region==='confirmation')return '<p>Human Confirmation · LOT L250117-0034 / Model PLT-400</p><div class="sample-radios">'+[['NG','NG (Defect)'],['OK','OK (Pass)'],['Recheck','Recheck']].map(([v,t])=>'<label><input type="radio" name="sample-verdict" data-sample-field="verdict" value="'+v+'" '+(s.verdict===v?'checked':'')+'>'+t+'</label>').join('')+'</div>'+button('confirm','Confirm · 샘플 판정 기록')+'<p>'+(s.confirmed?'기록된 판정: '+esc(s.verdict):'판정을 선택한 뒤 Confirm을 누르세요.')+'</p>';
  if(s.region==='coils')return table(['Warehouse (Coils)','검출 대상'],[['Coil 01','코일'],['Coil 02','코일'],['Coil 03','코일']]);
  if(s.region==='events')return table(['LOT','Model','Result','Detection'],[['L250117-0034','PLT-400',s.confirmed?s.verdict:'NG','Scratch'],['L250117-0034','PLT-400','OK','—']]);
  return table(['Detection Review','Region (px)','Details'],[['Scratch','x: 1148 / y: 562 · w: 336 / h: 120','Surface scratch'],['Product Label','x: 1868 / y: 922 · w: 426 / h: 144','Model / LOT / Barcode']])+'<p>이미지의 검출 후보를 작업자 판정 영역에서 확인·기록할 수 있습니다.</p>';
}
const twinRows=s=>{const r=scenarioResults(s);return [['Avg. Temp.','184.2 °C',r.average.toFixed(1)+' °C'],['Max. Temp.','209.8 °C',r.maximum.toFixed(1)+' °C'],['Residence Time','42.0 s',r.residence.toFixed(1)+' s'],['Outlet Temp.','162.4 °C',r.outlet.toFixed(1)+' °C']];};
function twinPanel(s) {
  if(s.region==='conditions')return '<div class="sample-sliders">'+[['temp','Inlet Temp. (°C)',120,220,1],['feed','Feed Flow (kg/h)',10,100,1],['speed','Roller Speed (m/min)',1,10,.5]].map(([id,label,min,max,step])=>'<label for="sample-'+id+'">'+label+'<output id="sample-'+id+'-value">'+s[id]+'</output><input type="range" id="sample-'+id+'" data-sample-range="'+id+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+s[id]+'"></label>').join('')+'</div><div id="sample-scenario-results">'+table(['Item','A','B'],twinRows(s))+'</div><p>화면 조작을 위한 가상 계산이며 실제 CFD 해석·공정 예측값이 아닙니다.</p>';
  if(s.region==='compare'||s.region==='profiles')return table(['Item','Scenario A','Scenario B'],twinRows(s))+'<p>공정 조건 영역에서 B 조건을 바꾸면 이 비교 결과도 갱신됩니다. 가상 계산 예시입니다.</p>';
  return table(['Production Cell 01','구성'],[['Feed System','공급'],['Mixing Tank','혼합'],['Process Chamber','공정 챔버'],['Roller Unit','롤러'],['Cooling Unit','냉각'],['Conveyor','이송'],['Piping','배관']]);
}
const panels={production:mesPanel,bigdata:dataPanel,safety:safetyPanel,groupware:groupPanel,quality:visionPanel,twin:twinPanel};

export function createMatchingSamples(host) {
  let state=null;
  const find=selector=>host.querySelector(selector);
  function updateStatus() {
    find('#sample-change-status').textContent=state.activity;
    find('#sample-change-status').hidden=!state.activity;
    const patch=find('#sample-live-values');
    patch.innerHTML=state.key==='production'&&state.running?'<span class="sample-mes-running">5 / 5 <small>Running</small></span>':'';
  }
  function renderPanel(focusSelector) {
    const definition=sampleDefinitions[state.key],region=definition.regions.find(x=>x[0]===state.region);
    host.querySelectorAll('[data-sample-region]').forEach(el=>{el.setAttribute('aria-pressed',String(el.dataset.sampleRegion===state.region));});
    find('#matching-controls').hidden=!region;
    if(region){find('#sample-region-title').textContent=region[1];find('#sample-region-body').innerHTML=panels[state.key](state);}
    updateStatus();
    if(focusSelector)find(focusSelector)?.focus({preventScroll:true});
  }
  function choose(region,origin) {
    if(!sampleDefinitions[state.key].regions.some(x=>x[0]===region))return;
    state.region=region;renderPanel('[data-sample-region="'+region+'"][data-region-origin="'+origin+'"]');
    find('#matching-controls').scrollIntoView({block:'nearest',behavior:'auto'});
  }
  host.addEventListener('click',event=>{
    const region=event.target.closest('[data-sample-region]');if(region){choose(region.dataset.sampleRegion,region.dataset.regionOrigin);return;}
    const action=event.target.closest('[data-sample-action]');if(action){state=applySampleAction(state,action.dataset.sampleAction);renderPanel('[data-sample-action="'+action.dataset.sampleAction+'"]');}
    if(event.target.closest('[data-sample-reset]')){const key=state.key,region=state.region;state=createSampleState(key);state.region=region;renderPanel('[data-sample-reset]');}
  });
  host.addEventListener('change',event=>{
    const field=event.target.dataset.sampleField;
    if(field&&['orderFilter','stockFilter','source','document','verdict'].includes(field)){state[field]=event.target.value;state.confirmed=false;renderPanel(field==='verdict'?'[data-sample-field="verdict"]:checked':'#sample-'+field);}
    if(event.target.matches('[data-sample-check]')){const id=event.target.dataset.sampleCheck;state=applySampleAction(state,'check-toggle',id);renderPanel('[data-sample-check="'+id+'"]');}
  });
  host.addEventListener('input',event=>{
    const key=event.target.dataset.sampleRange;if(!['temp','feed','speed'].includes(key))return;
    const value=Number(event.target.value);if(!Number.isFinite(value))return;
    state[key]=value;find('#sample-'+key+'-value').textContent=value;find('#sample-scenario-results').innerHTML=table(['Item','A','B'],twinRows(state));
    state.activity='Scenario B · '+state.temp+' °C / '+state.feed+' kg/h / '+state.speed+' m/min';updateStatus();
  });
  return {
    mount(key,focus=false) {
      state=createSampleState(key);const d=sampleDefinitions[key];host.style.setProperty('--sample-accent',d.accent);
      host.innerHTML='<div class="matching-screen"><img class="matching-image" width="1672" height="941" src="'+d.image+'" alt="'+esc(d.title)+' · 클릭한 미리보기와 동일한 화면"><div class="matching-hotspots">'+d.regions.map(([id,label,x,y,w,h],i)=>'<button type="button" class="sample-hotspot" data-sample-region="'+id+'" data-region-origin="image" aria-pressed="false" aria-label="'+esc(label)+' 샘플 조작" style="left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%"><span aria-hidden="true">'+(i+1)+'</span></button>').join('')+'</div><div id="sample-live-values" aria-hidden="true"></div></div><div class="matching-toolbar" aria-label="화면 내 샘플 영역">'+d.regions.map(([id,label],i)=>'<button type="button" data-sample-region="'+id+'" data-region-origin="toolbar" aria-pressed="false"><span>'+(i+1)+'</span>'+esc(label)+'</button>').join('')+'</div><p class="sample-change-status" id="sample-change-status" role="status" hidden></p><section class="matching-controls" id="matching-controls" aria-labelledby="sample-region-title" hidden><div class="sample-panel-heading"><h3 id="sample-region-title"></h3><button type="button" data-sample-reset>샘플 초기화</button></div><div id="sample-region-body"></div></section>';
      if(focus)find('[data-region-origin="toolbar"]')?.focus({preventScroll:true});
    },
    getState(){return structuredClone(state);},
  };
}
