import {createSolutionDialog} from './solution-dialog.mjs?v=20261204';
import {createImplementedSamples,sampleDefinitions} from './implemented-samples.mjs?v=20261207-stealth-delivery';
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
let inquiryBusy=false;
inquiryForm.addEventListener('input',e=>{
 if(e.target.matches('input,textarea,select'))e.target.setCustomValidity('');
 if(!inquiryBusy){$('#inquiry-status').textContent='';delete $('#inquiry-status').dataset.state;}
});
inquiryForm.addEventListener('submit',async e=>{
 e.preventDefault();
 if(inquiryBusy)return;
 inquiryFields.forEach(field=>field.setCustomValidity(field.required&&!field.value.trim()?'내용을 입력해 주세요.':''));
 if(!inquiryForm.reportValidity())return;
 const values=Object.fromEntries(new FormData(inquiryForm));
 values.needs=[...inquiryForm.querySelectorAll('input[name="inquiry-needs"]:checked')].map(field=>field.value);
 delete values['inquiry-needs'];
 const controls=[...inquiryForm.querySelectorAll('input,select,textarea,button')];
 const button=inquiryForm.querySelector('button[type="submit"]'),status=$('#inquiry-status');
 inquiryBusy=true;
 controls.forEach(control=>control.disabled=true);
 inquiryForm.setAttribute('aria-busy','true');
 button.textContent='전송 중…';status.textContent='상담 요청을 전송하고 있습니다.';status.dataset.state='pending';
 try{
  const response=await fetch(inquiryForm.action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(values)});
  const result=await response.json();
  if(!response.ok||result.success!==true)throw new Error(result.message||'메일 전송에 실패했습니다. 다시 시도해 주세요.');
  status.textContent=result.message;status.dataset.state='success';
  inquiryForm.reset();
 }catch(error){
  status.textContent=error.message||'연결이 원활하지 않습니다. 입력 내용은 유지됩니다. 잠시 후 다시 시도해 주세요.';status.dataset.state='error';
 }finally{
  controls.forEach(control=>control.disabled=false);
  inquiryForm.removeAttribute('aria-busy');
  button.textContent='상담 요청 보내기';inquiryBusy=false;
  status.scrollIntoView({block:'nearest',behavior:'smooth'});
 }
});
