import test from 'node:test';
import assert from 'node:assert/strict';
import {createSolutionDialog} from '../public/sfax/solution-dialog.mjs';

class Dialog extends EventTarget {
  open = false;
  scrollTop = 300;
  opens = 0;
  showModal() { this.open = true; this.opens++; }
  close() { this.open = false; this.dispatchEvent(new Event('close')); }
  getBoundingClientRect() { return {left:20,right:980,top:20,bottom:780}; }
}
function fixture() {
  const dialog = new Dialog(), renders = [], locks = [];
  let cleanups = 0, focus = 0;
  const trigger = {isConnected:true,focus(options) { assert.equal(options.preventScroll,true); focus++; }};
  const controller = createSolutionDialog({dialog,validKeys:['production','bigdata','safety','groupware','quality','twin'],render:(...args)=>renders.push(args),setPageLock:flag=>locks.push(flag),onClose:()=>cleanups++});
  return {dialog,controller,trigger,renders,locks,get cleanups(){return cleanups;},get focus(){return focus;}};
}
test('each thumbnail opens its corresponding example in a modal', () => {
  for (const key of ['production','bigdata','safety','groupware','quality','twin']) {
    const f=fixture();
    assert.equal(f.controller.open(key,f.trigger),true);
    assert.equal(f.dialog.open,true);
    assert.deepEqual(f.renders,[[key,true]]);
    assert.deepEqual(f.locks,[true]);
    assert.equal(f.dialog.scrollTop,0);
  }
});
test('closing releases the page, cleans up the scene and restores the invoking thumbnail', () => {
  const f=fixture();f.controller.open('production',f.trigger);f.controller.close();f.controller.close();
  assert.equal(f.dialog.open,false);assert.equal(f.cleanups,1);assert.equal(f.focus,1);
  assert.deepEqual(f.locks,[true,false]);
});
test('native Escape close also restores focus, and a detached opener is safe', () => {
  const f=fixture();f.controller.open('quality',f.trigger);f.trigger.isConnected=false;f.dialog.close();
  assert.equal(f.focus,0);assert.equal(f.cleanups,1);assert.deepEqual(f.locks,[true,false]);
});
test('changing an open example avoids a second showModal and retains its original opener', () => {
  const f=fixture();f.controller.open('production',f.trigger);f.controller.open('twin',null);f.controller.close();
  assert.equal(f.dialog.opens,1);assert.equal(f.focus,1);assert.equal(f.renders[1][0],'twin');
});
test('unknown examples do not open or lock the page; backdrop clicks close but interior clicks do not', () => {
  const f=fixture();assert.equal(f.controller.open('missing',f.trigger),false);assert.equal(f.dialog.open,false);assert.deepEqual(f.locks,[]);
  f.controller.open('safety',f.trigger);
  const click=(x,y)=>{const e=new Event('click');Object.assign(e,{clientX:x,clientY:y});f.dialog.dispatchEvent(e);};
  click(100,100);assert.equal(f.dialog.open,true);
  click(5,5);assert.equal(f.dialog.open,false);assert.equal(f.focus,1);
});
