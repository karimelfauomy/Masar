
document.querySelectorAll('[data-go]').forEach(function(b){b.onclick=function(){
  document.querySelectorAll('section').forEach(function(s){s.classList.toggle('on',s.id===b.dataset.go);});
  document.querySelectorAll('nav button').forEach(function(n){n.classList.toggle('on',n.dataset.go===b.dataset.go);});
  window.scrollTo(0,0);
};});
document.querySelectorAll('[data-go="intro"]').forEach(function(x){x.addEventListener('click',function(){
  document.querySelectorAll('#intro *').forEach(function(el){el.getAnimations().forEach(function(an){an.currentTime=0;an.play();});});
});});
var ai=window.claude&&window.claude.use?window.claude.use('sample'):Promise.resolve(null),said=[],busy=false;
var steps=window.LESSON_STEPS,i=0,lt=document.getElementById('teacher'),note=document.getElementById('vnote'),lbusy=false;
function show(){lt.textContent=steps[i];document.getElementById('count').textContent='الخطوة '+(i+1)+' من '+steps.length;document.getElementById('lans').textContent='';if(window.speechSynthesis)speechSynthesis.cancel();}
show();
document.getElementById('next').onclick=function(){i=(i+1)%steps.length;show();};
document.getElementById('hear').onclick=function(){speak(document.getElementById('lans').textContent||lt.textContent);};
var bot=document.getElementById('bot'),mic=document.getElementById('mic'),lq=document.getElementById('lq');
function speak(text){
  if(!window.speechSynthesis){note.textContent='الصوت مش مدعوم على الجهاز ده';return;}
  speechSynthesis.cancel();
  var u=new SpeechSynthesisUtterance(text);u.lang='ar-EG';
  var v=speechSynthesis.getVoices().filter(function(x){return x.lang.indexOf('ar')===0;})[0];if(v)u.voice=v;
  u.onstart=function(){bot.classList.add('talk');};
  u.onend=u.onerror=function(){bot.classList.remove('talk');};
  speechSynthesis.speak(u);
}
var dic=null,on=false;
if(window.claude&&window.claude.use)window.claude.use('dictation').then(function(d){
  if(!d)return;dic=d;
  d.onFinal(function(e){lq.value+=e.text+' ';});
  d.onState(function(e){
    var was=on;on=e.state==='listening';mic.textContent=on?'⏹️ خلصت كلامي':'🎙️ اتكلم مع المعلم';
    if(was&&e.state==='idle'&&e.reason==='stopped')setTimeout(function(){document.getElementById('lsend').click();},300);
  });
});
mic.onclick=function(){
  if(window.speechSynthesis){speechSynthesis.cancel();speechSynthesis.speak(new SpeechSynthesisUtterance(' '));}
  if(!dic){lq.focus();note.textContent='دوس على المايك اللي في كيبورد الموبايل، اتكلم، وبعدين دوس ابعت';return;}
  if(on){dic.stop();return;}
  lq.value='';dic.start().catch(function(){note.textContent='المايك مش متاح، اكتب إجابتك';});
};
document.getElementById('lsend').onclick=async function(){
  var t=document.getElementById('lq').value.trim(),out=document.getElementById('lans');
  if(!t||lbusy)return;lbusy=true;var at=i;if(window.speechSynthesis)speechSynthesis.speak(new SpeechSynthesisUtterance(' '));out.textContent='المعلم بيفكر...';
  try{
    var sample=await ai;if(!sample){out.textContent='المعلم مش متاح في العرض ده';return;}
    var r=await sample('أنت معلم مصري صبور لطالب ثانوي في درس التفاوض. رد بالمصري في ٣ جمل بدون ماركداون: شجّعه، وصحّح برفق، ولا تخرج عن الدرس. كلامك قبلها: '+steps[at]+'\nرد الطالب: '+t,{cache:false});
    if(at===i){out.textContent=r.text;speak(r.text);document.getElementById('lq').value='';}
  }catch(e){out.textContent='معرفتش أرد، جرّب تاني';}
  finally{lbusy=false;}
};
document.getElementById('teachbtn').onclick=async function(){
  var t=document.getElementById('ans').value.trim(),out=document.getElementById('reply');
  if(!t||busy)return;busy=true;out.textContent='سليم بيفكر...';
  try{
    var sample=await ai;if(!sample){out.textContent='سليم مش متاح في العرض ده';return;}
    said.push(t);
    var r=await sample('أنت سليم، طالب ثانوي مصري مش فاهم الفرق بين التفاوض والجدال. زميلك بيشرحلك. رد بالمصري في جملتين: لو الشرح صح وكامل (التفاوض يدور على حل يرضي الطرفين، والجدال هدفه الغلبة) قول إنك فهمت وابدأ ردك بـ "فهمت". لو ناقص أو غلط اسأل سؤال واحد يكشف النقص من غير ما تقول الإجابة. شرح زميلك لحد دلوقتي:\n'+said.join('\n'),{cache:false});
    out.textContent='سليم: '+r.text;document.getElementById('ans').value='';
  }catch(e){out.textContent='سليم مردش، جرّب تاني';}
  finally{busy=false;}
};
