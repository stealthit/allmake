import {createSolutionDialog} from './solution-dialog.mjs?v=20261204';
import {createImplementedSamples,sampleDefinitions} from './implemented-samples.mjs?v=20261204-reviewed-samples';
import {experienceHash,experienceKey,activeSection} from './navigation.mjs?v=20261204';
const $=selector=>document.querySelector(selector);
const sampleApp=createImplementedSamples($('#implemented-sample'));
let selectedExperience='production',renderedExperience=null,returnHash='#solutions';
const solutionDialog=createSolutionDialog({
 dialog:$('#solution-dialog'),
 validKeys:Object.keys(sampleDefinitions),
 render:(key,focus)=>{selectedExperience=key;renderedExperience=key;$('#demo-dialog-title').textContent=sampleDefinitions[key].title;sampleApp.mount(key,focus);},
 setPageLock:locked=>document.documentElement.classList.toggle('demo-is-open',locked),
 onClose:()=>{
  sampleApp.dispose();renderedExperience=null;
  if(experienceKey(location.hash,selectedExperience)){
   if(history.state?.sfaxExperience)history.back();
   else{history.replaceState(null,'',location.pathname+location.search+(returnHash||'#solutions'));const target=document.getElementById((returnHash||'#solutions').slice(1));target?.scrollIntoView({behavior:'instant',block:'start'});}
  }
 },
});
function defaultDemoInvoker(key=selectedExperience){return document.querySelector(`[data-open-demo="${key}"]`)||$('.brand');}
function openExperience(key,trigger){
 if(!sampleDefinitions[key])return;
 if(!$('#solution-dialog').open)returnHash=experienceKey(location.hash,selectedExperience)?'#solutions':location.hash;
 const route={sfaxExperience:true,returnHash};
 if($('#solution-dialog').open)history.replaceState(route,'',experienceHash(key));
 else history.pushState(route,'',experienceHash(key));
 solutionDialog.open(key,trigger);
}
function syncLocation(){
 if(location.hash==='#expertise')history.replaceState(history.state,'','#project-management');
 const key=experienceKey(location.hash,selectedExperience);
 if(key){
  returnHash=history.state?.returnHash??'#solutions';
  if(!$('#solution-dialog').open||renderedExperience!==key)solutionDialog.open(key,defaultDemoInvoker(key));
 }else if($('#solution-dialog').open)solutionDialog.close();
}
document.addEventListener('click',event=>{
 if(event.target.closest('[data-close-demo]')){solutionDialog.close();return;}
 const trigger=event.target.closest('[data-open-demo]');
 if(trigger){
  event.preventDefault();
  openExperience(trigger.dataset.openDemo,trigger);
 }
});
const solutionLinks=[...document.querySelectorAll('.solution-index a')];
const solutionCards=[...document.querySelectorAll('.solution-card')];
let solutionNavFrame=0;
function syncSolutionIndex(){
 solutionNavFrame=0;
 const offset=$('.site-header').getBoundingClientRect().height+24;
 const active=activeSection(solutionCards.map(card=>({id:card.id,top:card.getBoundingClientRect().top})),offset)||solutionCards[0].id;
 solutionLinks.forEach(link=>{
  if(link.hash==='#'+active)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');
 });
}
function scheduleSolutionIndex(){if(!solutionNavFrame)solutionNavFrame=requestAnimationFrame(syncSolutionIndex);}
window.addEventListener('scroll',scheduleSolutionIndex,{passive:true});
window.addEventListener('hashchange',scheduleSolutionIndex);
scheduleSolutionIndex();
function setHeaderOffset(){document.documentElement.style.setProperty('--sf-header-offset',Math.ceil($('.site-header').getBoundingClientRect().height+16)+'px');scheduleSolutionIndex();}
new ResizeObserver(setHeaderOffset).observe($('.site-header'));
window.addEventListener('resize',setHeaderOffset);
window.addEventListener('popstate',syncLocation);
window.addEventListener('hashchange',syncLocation);
setHeaderOffset();syncLocation();
document.fonts.ready.then(setHeaderOffset);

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
