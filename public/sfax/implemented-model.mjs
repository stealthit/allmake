export const sampleDefinitions={
 production:{id:'mes-wms',title:'Manufacturing Operations',accent:'#176a43',nav:['Operations','Production','Work Orders','MES','WMS','Inventory','Traceability','Analytics','Settings']},
 bigdata:{id:'big-data',title:'Manufacturing Data Platform',accent:'#077f83',nav:['Data Sources','Pipelines','Lake','Analytics']},
 safety:{id:'safety',title:'Safety & Environment',accent:'#196649',nav:['Overview','Inspections','Risk Issues','Environment','Corrective Actions']},
 groupware:{id:'groupware',title:'Work & Approvals',accent:'#5746b4',nav:['Inbox','Approvals','Expenses','Documents']},
 quality:{id:'vision-ai',title:'Vision Inspection',accent:'#7734b8',nav:['Vision Inspection','Inspection History','LOT Traceability','Warehouse']},
 twin:{id:'digital-twin',title:'Process Simulation',accent:'#117e83',nav:['Overview','Digital Twin','Process Simulation','Scenario','Results','Data','Settings']},
};
export const workOrders=[
 {id:'WO-100428',product:'AX-100',plan:1000,done:820,status:'In Process'},
 {id:'WO-100429',product:'AX-200',plan:800,done:640,status:'In Process'},
 {id:'WO-100430',product:'BX-110',plan:1200,done:1200,status:'Completed'},
 {id:'WO-100431',product:'BX-120',plan:600,done:120,status:'In Process'},
 {id:'WO-100432',product:'CX-300',plan:1000,done:0,status:'Planned'},
];
export const inspectionTasks=[
 ['Safety walkdown','Production A','Safety','Jan 27'],['Ventilation check','Machining','Environment','Jan 27'],
 ['Waste storage inspection','Utilities','Environment','Jan 28'],['Fire protection check','Warehouse','Safety','Jan 28'],
 ['Chemical storage check','Production B','Safety','Jan 29'],['Air emission record','Utilities (Boiler)','Environment','Jan 29'],
 ['Wastewater record','Utilities (WWTP)','Environment','Jan 29'],['Noise level check','Assembly','Environment','Jan 30'],
 ['Lighting / walkway check','Production A','Safety','Jan 30'],['Emergency equipment check','All Areas','Safety','Jan 31'],
 ['Recycling & waste tracking','Warehouse','Environment','Jan 31'],['Spill prevention check','Chemical Area','Environment','Jan 31'],
];
export const approvalDocuments=[
 {id:'invoice',title:'Electronic Invoice Approval',type:'Invoice',amount:1250000,status:'Pending',date:'2025-01-22'},
 {id:'expense',title:'Business Expense Reimbursement',type:'Expense',amount:340000,status:'Pending',date:'2025-01-21'},
 {id:'purchase',title:'Material Purchase (Plant)',type:'Purchase',amount:4500000,status:'In Review',date:'2025-01-20'},
 {id:'tool',title:'Tool Replacement Approval',type:'General',amount:780000,status:'In Review',date:'2025-01-18'},
 {id:'facility',title:'Facility Maintenance Expense',type:'Expense',amount:1200000,status:'Approved',date:'2025-01-17'},
 {id:'office',title:'Office Supplies Purchase',type:'Purchase',amount:260000,status:'Approved',date:'2025-01-16'},
 {id:'service',title:'External Service (Inspection)',type:'Invoice',amount:3000000,status:'Rejected',date:'2025-01-15'},
 {id:'travel',title:'Travel Expense Settlement',type:'Expense',amount:520000,status:'Approved',date:'2025-01-13'},
];
export function createState(key){
 if(!sampleDefinitions[key])throw new Error('Unknown sample');
 return {key,tab:sampleDefinitions[key].nav[key==='bigdata'?1:key==='groupware'?1:key==='twin'?2:0],notice:'',
 orders:structuredClone(workOrders),orderFilter:'All Status',orderSearch:'',raw:1120,wip:726,fg:1000,moveQty:10,stockFilter:'All Locations',running:false,machine:'L03',lot:'LOT-2501-00437',alerts:true,
 source:'All Sources',jobFilter:'All Jobs',runs:0,period:'Last 24 Hours',checked:[],area:'All Areas',taskStatus:'All Status',closedRisks:[],
 documents:structuredClone(approvalDocuments),document:'invoice',docType:'All Types',docStatus:'All Status',docSearch:'',attachment:false,
 sample:1,verdict:'NG',remark:'',confirmations:[],visionMode:'Plate',temp:175,feed:60,speed:5,pressure:100,coolant:20,scenario:'B',view:'3D Model',part:'Process Chamber'};
}
export function filteredOrders(s){return s.orders.filter(r=>(s.orderFilter==='All Status'||r.status===s.orderFilter)&&(!s.orderSearch||(r.id+' '+r.product).toLowerCase().includes(s.orderSearch.toLowerCase())));}
export function inventoryTotal(s){return s.raw+s.wip+s.fg;}
export function filteredTasks(s){return inspectionTasks.map((r,i)=>({id:i,name:r[0],area:r[1],type:r[2],due:r[3],status:s.checked.includes(i)?'Completed':i<7?'Pending':'Not Started'})).filter(r=>(s.area==='All Areas'||r.area.includes(s.area))&&(s.taskStatus==='All Status'||s.taskStatus===r.status));}
export function filteredDocuments(s){return s.documents.filter(r=>(s.docType==='All Types'||r.type===s.docType)&&(s.docStatus==='All Status'||r.status===s.docStatus)&&(!s.docSearch||r.title.toLowerCase().includes(s.docSearch.toLowerCase())));}
export function scenarioResults(s){
 const pressure=(s.pressure-100)*.025,cooling=(s.coolant-20)*-.18;
 return {average:184.2+(s.temp-180)*1.32+(s.feed-60)*.04+(s.speed-5)*.8+pressure+cooling,
 maximum:209.8+(s.temp-180)*1.34+(s.feed-60)*.04+(s.speed-5)*.8+pressure+cooling,
 residence:42+(s.temp-180)*.7+(60-s.feed)*.1+(5-s.speed)*.8,
 outlet:162.4+(s.temp-180)*1.1+cooling};
}
export function reduce(s,action,value){
 const n=structuredClone(s);
 if(action==='nav'&&sampleDefinitions[s.key].nav.includes(value)){n.tab=value;if(s.key==='production'&&['Operations','Production'].includes(value)){n.orderSearch='';n.orderFilter='All Status';}}
 if(action==='line-toggle'){n.running=!n.running;n.notice=n.running?'L05 Packing resumed · 5 / 5 lines running':'L05 Packing · Changeover';}
 if(action==='order-complete'){const r=n.orders.find(x=>x.id===value);if(r){r.done=r.plan;r.status='Completed';n.notice=r.id+' · Completed';}}
 if(action==='stock-move'){
  const qty=Number(n.moveQty);if(!Number.isFinite(qty)||qty<=0||qty>n.raw||!Number.isInteger(qty)){n.notice='이동 수량은 원자재 재고 이하의 양의 정수로 입력하세요.';return n;}
  n.raw-=qty;n.wip+=qty;n.notice='WH-01 → WH-02 · '+qty+' PAL transferred';
 }
 if(action==='task-toggle'){const id=Number(value);if(Number.isInteger(id)&&id>=0&&id<inspectionTasks.length){n.checked=n.checked.includes(id)?n.checked.filter(x=>x!==id):[...n.checked,id];n.notice=n.checked.length+' / 12 inspections completed';}}
 if(action==='risk-close'){const id=Number(value);if([0,1,2].includes(id)&&!n.closedRisks.includes(id))n.closedRisks.push(id);n.notice='Corrective action completed';}
 if(action==='pipeline-run'){n.runs++;n.notice='Sample pipeline #'+n.runs+' · ERP → Kafka → HDFS → Analytics · Success';}
 if(action==='doc-select'&&n.documents.some(x=>x.id===value)){n.document=value;n.attachment=false;}
 if(['approve','return','request-info'].includes(action)){const d=n.documents.find(x=>x.id===n.document);d.status=action==='approve'?'Approved':action==='return'?'Returned':'Info Requested';n.notice=d.title+' · '+d.status;}
 if(action==='attachment')n.attachment=!n.attachment;
 if(action==='vision-sample'){
  const id=Number(value);if(id>=1&&id<=10){n.sample=id;n.verdict=[1,4,8].includes(id)?'NG':'OK';n.remark='';}
 }
 if(action==='vision-confirm'){n.confirmations.unshift({sample:n.sample,verdict:n.verdict,remark:n.remark});n.notice='Sample #'+n.sample+' · '+n.verdict+' · 판정 기록 완료';}
 if(action==='scenario'){n.scenario=value;n.temp=value==='A'?180:175;n.feed=60;n.speed=5;n.pressure=100;n.coolant=20;n.notice='Scenario '+value+' loaded';}
 if(action==='view'&&['3D Model','Field View','Process View'].includes(value))n.view=value;
 if(action==='machine')n.machine=value;
 if(action==='part')n.part=value;
 if(action==='alerts')n.alerts=!n.alerts;
 if(action==='reset')return createState(s.key);
 return n;
}
