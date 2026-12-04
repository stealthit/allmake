import {createSolutionDialog} from './solution-dialog.mjs?v=20261204';
import {createImplementedSamples,sampleDefinitions} from './implemented-samples.mjs?v=20261204-native';
const $=selector=>document.querySelector(selector);
const sampleApp=createImplementedSamples($('#implemented-sample'));
const solutionDialog=createSolutionDialog({
 dialog:$('#solution-dialog'),
 validKeys:Object.keys(sampleDefinitions),
 render:(key,focus)=>{$('#demo-dialog-title').textContent=sampleDefinitions[key].title;sampleApp.mount(key,focus);},
 setPageLock:locked=>document.documentElement.classList.toggle('demo-is-open',locked),
 onClose:()=>sampleApp.dispose(),
});
function closeMenu(){
 $('#navigation').classList.remove('open');
 $('.menu-toggle').setAttribute('aria-expanded','false');
 $('.menu-toggle').setAttribute('aria-label','메뉴 열기');
}
document.addEventListener('click',event=>{
 if(event.target.closest('[data-close-demo]'))solutionDialog.close();
 const trigger=event.target.closest('[data-open-demo]');
 if(trigger){
  event.preventDefault();
  const returnTo=trigger.closest('#navigation')&&$('.menu-toggle').getAttribute('aria-expanded')==='true'?$('.menu-toggle'):trigger;
  solutionDialog.open(trigger.dataset.openDemo,returnTo);
  closeMenu();
 }
});
$('.menu-toggle').addEventListener('click',()=>{
 const open=$('.menu-toggle').getAttribute('aria-expanded')!=='true';
 $('.menu-toggle').setAttribute('aria-expanded',String(open));
 $('.menu-toggle').setAttribute('aria-label',open?'메뉴 닫기':'메뉴 열기');
 $('#navigation').classList.toggle('open',open);
});
document.querySelectorAll('.site-header a').forEach(link=>link.addEventListener('click',closeMenu));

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

const defaultDemoInvoker=()=>matchMedia('(max-width:760px)').matches?$('.menu-toggle'):$('.nav-demo');
if(location.hash==='#experience')solutionDialog.open('production',defaultDemoInvoker());
window.addEventListener('hashchange',()=>{if(location.hash==='#experience')solutionDialog.open('production',defaultDemoInvoker());});
