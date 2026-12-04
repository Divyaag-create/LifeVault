const $=s=>document.querySelector(s);
const form=$('#form'), file=$('#file'), avatar=$('#avatar');
let photo='';

/* photo upload + preview */
avatar.addEventListener('click',()=>file.click());
avatar.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();file.click()}});
file.addEventListener('change',()=>{
  const f=file.files[0]; $('#photoMsg').textContent='';
  if(!f) return;
  if(!f.type.startsWith('image/')){$('#photoMsg').textContent='Choose an image file.';file.value='';return}
  if(f.size>2*1024*1024){$('#photoMsg').textContent='Photo must be under 2 MB.';file.value='';return}
  const r=new FileReader();
  r.onload=()=>{photo=r.result;avatar.innerHTML='<img alt="Profile preview" src="'+photo+'">';$('#rm').hidden=false;progress()};
  r.readAsDataURL(f);
});
$('#rm').addEventListener('click',()=>{photo='';file.value='';avatar.textContent='Add photo';$('#rm').hidden=true;progress()});

/* password */
$('#show').addEventListener('click',e=>{const p=$('#pw');const s=p.type==='password';p.type=s?'text':'password';e.target.textContent=s?'Hide':'Show'});
function strength(v){let s=0;if(v.length>=8)s++;if(/[A-Z]/.test(v)&&/[a-z]/.test(v))s++;if(/\d/.test(v))s++;if(/[^\w\s]/.test(v))s++;return s}
$('#pw').addEventListener('input',e=>{const s=strength(e.target.value);document.querySelectorAll('#meter i').forEach((el,i)=>el.classList.toggle('on',i<s))});

/* slider + cert field */
$('#hrs').addEventListener('input',e=>$('#hrsOut').textContent=e.target.value+' hrs');
const focusBoxes=[...document.querySelectorAll('[name=focus]')];
const chosen=()=>focusBoxes.filter(c=>c.checked).map(c=>c.value);
focusBoxes.forEach(c=>c.addEventListener('change',()=>{$('#certWrap').hidden=!chosen().includes('Certifications')}));

/* validation */
const rules={
  name:()=>$('#name').value.trim().length>=2||'Enter your full name.',
  email:()=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test($('#email').value.trim())||'Enter a valid email address.',
  pw:()=>strength($('#pw').value)>=3||'Use 8+ characters with upper and lower case, a number or a symbol.',
  goal:()=>!!$('#goal').value||'Choose your main goal.',
  focus:()=>chosen().length>0||'Pick at least one area to track.',
  terms:()=>$('#terms').checked||'Accept the terms to continue.'
};
function check(k){
  const box=document.querySelector('[data-f='+k+']'), r=rules[k]();
  box.classList.toggle('bad',r!==true);
  box.querySelector('.msg').textContent=r===true?'':r;
  return r===true;
}
Object.keys(rules).forEach(k=>{
  const box=document.querySelector('[data-f='+k+']');
  box.addEventListener('focusout',()=>check(k));
  box.addEventListener('input',()=>{if(box.classList.contains('bad'))check(k)});
  box.addEventListener('change',()=>{if(box.classList.contains('bad'))check(k)});
});

/* progress bar */
function progress(){
  const done=[...Object.keys(rules).filter(k=>rules[k]()===true),...(photo?['photo']:[])].length;
  const p=Math.round(done/(Object.keys(rules).length+1)*100);
  $('#fill').style.width=p+'%';$('#pct').textContent=p+'% complete';
}
form.addEventListener('input',progress);form.addEventListener('change',progress);

/* submit */
form.addEventListener('submit',e=>{
  e.preventDefault();
  const ok=Object.keys(rules).map(check).every(Boolean);
  if(!ok){const b=document.querySelector('.f.bad');if(b)b.scrollIntoView({behavior:'smooth',block:'center'});return}
  const name=$('#name').value.trim(), areas=chosen();
  $('#dAvatar').innerHTML=photo?'<img alt="" src="'+photo+'">':'<span style="font-size:2rem;font-weight:700">'+name[0].toUpperCase()+'</span>';
  $('#dName').textContent='Welcome, '+name.split(' ')[0]+'.';
  $('#dGoal').textContent='Your goal: '+$('#goal').value+($('#cert').value.trim()&&areas.includes('Certifications')?' ('+$('#cert').value.trim()+')':'');
  $('#dTags').innerHTML='';areas.forEach(a=>{const s=document.createElement('span');s.textContent=a;$('#dTags').appendChild(s)});
  $('#sHrs').textContent=$('#hrs').value;$('#sTrack').textContent=areas.length;$('#sLvl').textContent=$('#level').value;
  form.hidden=true;$('#done').hidden=false;
});
$('#again').addEventListener('click',()=>{
  form.reset();photo='';avatar.textContent='Add photo';$('#rm').hidden=true;$('#certWrap').hidden=true;$('#hrsOut').textContent='8 hrs';
  document.querySelectorAll('#meter i').forEach(i=>i.classList.remove('on'));progress();
  $('#done').hidden=true;form.hidden=false;
});
