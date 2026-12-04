import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {sampleDefinitions,createSampleState,applySampleAction,visibleOrders,scenarioResults} from '../public/sfax/matching-samples.mjs';

test('every opened sample uses exactly the image shown in its own preview card',async()=>{
 const html=await readFile(new URL('../public/sfax/index.html',import.meta.url),'utf8');
 assert.equal(Object.keys(sampleDefinitions).length,6);
 for(const [key,definition] of Object.entries(sampleDefinitions)){
  const button=html.match(new RegExp('<button[^>]+class="solution-preview"[^>]+data-open-demo="'+key+'"[^>]*>([\\s\\S]*?)</button>'));
  assert.ok(button,key);
  const image=button[1].match(/<img[^>]+src="([^"]+)"/)[1];
  assert.equal(definition.image,image,key);
  assert.ok((await readFile(new URL('../public'+image,import.meta.url))).length>0);
 }
});
test('screen regions stay inside their source image and all open with untouched sample data',()=>{
 for(const [key,d] of Object.entries(sampleDefinitions)){
  assert.equal(createSampleState(key).region,null);
  for(const [id,label,x,y,w,h] of d.regions){assert.ok(id&&label);assert.ok(x>=0&&y>=0&&x+w<=100&&y+h<=100);}
 }
 assert.throws(()=>createSampleState('missing'));
});
test('MES sample matches the pictured work orders and conserves inventory when moved',()=>{
 const initial=createSampleState('production');
 assert.deepEqual(visibleOrders(initial)[0],['WO-100428','AX-100',1000,820,'In Process']);
 const completed=applySampleAction(initial,'order-complete');completed.orderFilter='Completed';
 assert.equal(visibleOrders(completed).length,2);assert.equal(initial.completed,false);
 const moved=applySampleAction(initial,'stock-move');assert.equal(moved.raw,1110);assert.equal(moved.wip,736);assert.equal(moved.raw+moved.wip+1000,2846);
 const running=applySampleAction(initial,'line-toggle');assert.equal(running.running,true);assert.equal(applySampleAction(running,'line-toggle').running,false);
});
test('pipeline runs and safety completion are isolated, repeatable local sample changes',()=>{
 const data=applySampleAction(createSampleState('bigdata'),'pipeline-run');assert.equal(data.runs,1);
 const initial=createSampleState('safety');const checked=applySampleAction(initial,'check-toggle',0);
 assert.deepEqual(checked.checked,[0]);assert.deepEqual(initial.checked,[]);
 assert.deepEqual(applySampleAction(checked,'check-toggle',0).checked,[]);
 assert.deepEqual(applySampleAction(initial,'check-toggle',99).checked,[]);
});
test('approval and vision confirmation update only the selected sample record',()=>{
 const group=createSampleState('groupware');group.document='expense';
 const approved=applySampleAction(group,'approve');assert.equal(approved.approvals.expense,'Approved');assert.equal(approved.approvals.invoice,'Pending');
 const vision=createSampleState('quality');vision.verdict='OK';const confirmed=applySampleAction(vision,'confirm');
 assert.equal(confirmed.confirmed,true);assert.match(confirmed.activity,/L250117-0034 · OK/);
});
test('twin starts from the pictured scenario and changes its comparison deterministically',()=>{
 const twin=createSampleState('twin');const result=scenarioResults(twin);
 for(const [key,value] of Object.entries({average:177.6,maximum:203.1,residence:38.5,outlet:156.9}))assert.ok(Math.abs(result[key]-value)<1e-9,key);
 twin.temp=190;assert.ok(scenarioResults(twin).average>184.2);assert.deepEqual(scenarioResults(twin),scenarioResults(twin));
});
