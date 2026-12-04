import test from 'node:test';
import assert from 'node:assert/strict';
import {sampleDefinitions,createState,reduce,filteredOrders,filteredTasks,filteredDocuments,inventoryTotal,scenarioResults} from '../public/sfax/implemented-model.mjs';
import {renderSample} from '../public/sfax/implemented-samples.mjs';
test('all six previews open real native controls without a full-screen raster or hotspots',()=>{
 assert.equal(Object.keys(sampleDefinitions).length,6);
 for(const key of Object.keys(sampleDefinitions)){
  const s=createState(key),html=renderSample(s);assert.match(html,/<button/);assert.match(html,/<table/);assert.doesNotMatch(html,/<img|matching-image|sample-hotspot|matching-controls/);
  for(const nav of sampleDefinitions[key].nav)assert.ok(renderSample(reduce(s,'nav',nav)).includes(nav));
 }
 assert.throws(()=>createState('missing'));
});
test('inventory transfers conserve stock and reject invalid quantities without mutation',()=>{
 const s=createState('production'),moved=reduce(s,'stock-move');assert.equal(moved.raw,1110);assert.equal(moved.wip,736);assert.equal(inventoryTotal(moved),2846);assert.equal(s.raw,1120);
 for(const qty of [-1,0,1.5,1121,Infinity,NaN]){const bad=reduce({...s,moveQty:qty},'stock-move');assert.equal(bad.raw,s.raw);assert.match(bad.notice,/양의 정수/);}
});
test('work-order completion, status filter and search refer to the same table records',()=>{
 const s=createState('production');assert.equal(filteredOrders(s).length,5);
 const next=reduce(s,'order-complete','WO-100428');next.orderFilter='Completed';assert.equal(filteredOrders(next).length,2);assert.equal(s.orders[0].done,820);
 next.orderSearch='AX-100';assert.deepEqual(filteredOrders(next).map(r=>r.id),['WO-100428']);
 const overview=reduce(next,'nav','Operations');assert.equal(filteredOrders(overview).length,5);assert.equal(overview.orderSearch,'');
});
test('safety checklist filtering and completion are reversible and bounded',()=>{
 const s=createState('safety'),next=reduce(s,'task-toggle',0);assert.equal(filteredTasks(next).filter(r=>r.status==='Completed').length,1);assert.deepEqual(s.checked,[]);
 assert.deepEqual(reduce(next,'task-toggle',0).checked,[]);assert.deepEqual(reduce(s,'task-toggle',99).checked,[]);
 assert.equal(filteredTasks({...next,area:'Warehouse'}).length,2);
});
test('approval changes only the selected document, and local feedback is escaped',()=>{
 const s=createState('groupware');s.document='expense';const next=reduce(s,'approve');assert.equal(next.documents.find(r=>r.id==='expense').status,'Approved');assert.equal(next.documents[0].status,'Pending');
 assert.equal(filteredDocuments({...next,docStatus:'Approved'}).length,4);
 const v=createState('quality');v.remark='<img onerror=alert(1)>';const c=reduce(v,'vision-confirm');assert.equal(c.confirmations.length,1);assert.doesNotMatch(renderSample(c),/<img/);assert.match(renderSample(c),/&lt;img/);
});
test('scenario sliders change deterministic local results from the depicted baseline',()=>{
 const s=createState('twin'),r=scenarioResults(s);for(const [k,v] of Object.entries({average:177.6,maximum:203.1,residence:38.5,outlet:156.9}))assert.ok(Math.abs(r[k]-v)<1e-8);
 assert.equal(scenarioResults(reduce(s,'scenario','A')).average,184.2);assert.notEqual(scenarioResults({...s,temp:190}).average,r.average);
 assert.equal(reduce(createState('bigdata'),'pipeline-run').runs,1);
});
