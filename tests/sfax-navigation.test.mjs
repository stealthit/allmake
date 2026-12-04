import test from 'node:test';
import assert from 'node:assert/strict';
import {experienceHash,experienceKey,activeSection} from '../public/sfax/navigation.mjs';
test('every solution has a stable direct experience link that opens the same solution',()=>{
 for(const [key,path] of Object.entries({production:'mes-wms',bigdata:'big-data',safety:'safety',groupware:'groupware',quality:'vision-ai',twin:'digital-twin'})){
  assert.equal(experienceHash(key),'#experience/'+path);assert.equal(experienceKey('#experience/'+path),key);
 }
});
test('the legacy experience entry follows the current solution, with a safe default',()=>{
 assert.equal(experienceKey('#experience','quality'),'quality');assert.equal(experienceKey('#experience'),'production');assert.equal(experienceKey('#experience','unknown'),'production');
});
test('section anchors and malformed sample routes cannot open a different sample',()=>{
 for(const hash of ['#solutions','#project-management','#contact','#experience/not-real','#experience/mes-wms/extra','#experience/%ZZ'])assert.equal(experienceKey(hash),null);
 assert.equal(experienceHash('constructor'),null);assert.equal(experienceHash('unknown'),null);
});
test('section activation respects the fixed header boundary and clears on the hero',()=>{
 assert.equal(activeSection([{id:'solutions',top:600},{id:'project-management',top:1200},{id:'contact',top:2000}],100),null);
 assert.equal(activeSection([{id:'solutions',top:-800},{id:'project-management',top:100},{id:'contact',top:1600}],100),'project-management');
 assert.equal(activeSection([{id:'solutions',top:-1800},{id:'project-management',top:-100},{id:'contact',top:900}],100),'project-management');
 assert.equal(activeSection([{id:'solutions',top:-2800},{id:'project-management',top:-1100},{id:'contact',top:80}],100),'contact');
});
