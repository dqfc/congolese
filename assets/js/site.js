(function(){
'use strict';
document.documentElement.classList.add('js');
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};

/* Mobile menu */
var menu=$('.menu');
if(menu)menu.addEventListener('click',function(){
  menu.setAttribute('aria-expanded',$('.nav').classList.toggle('open'));
});

/* Image carousels */
$$('.carousel').forEach(function(c){
  var slides=$$('.slide',c),i=0,timer=null,out=$('output',c);
  function show(n){
    if(n!==i)c.classList.add('moved');
    slides[i].classList.remove('on');i=(n+slides.length)%slides.length;
    slides[i].classList.add('on');out.textContent=(i+1)+' of '+slides.length;
  }
  /* Always autoplays. Using the arrows restarts the countdown; keyboard focus holds the slide. */
  function play(){
    clearInterval(timer);
    timer=setInterval(function(){if(!c.querySelector(':focus-visible'))show(i+1)},5000);
  }
  $('[data-prev]',c).addEventListener('click',function(){show(i-1);play()});
  $('[data-next]',c).addEventListener('click',function(){show(i+1);play()});
  show(0);
  play();
});

/* Filterable tables */
var filter=$('#filter');
if(filter)filter.addEventListener('input',function(){
  var q=filter.value.trim().toLowerCase(),n=0;
  $$('tbody tr').forEach(function(r){r.hidden=r.textContent.toLowerCase().indexOf(q)<0;if(!r.hidden)n++});
  $('#count').textContent=n+(n===1?' result':' results');
});

/* Forms. Everything stays in the page: no request is made and nothing is stored. */
function check(box){
  var first=null,seen={};
  $$('input,select,textarea',box).forEach(function(el){
    if(el.type==='radio'){if(seen[el.name])return;seen[el.name]=1}
    var f=el.closest('.field'),old=$('.err',f),msg='';
    if(el.value.trim()===''&&el.required)msg='Enter or select an answer';
    else if(el.validity.valueMissing)msg=el.type==='checkbox'?'Tick this box to continue':'Select an answer';
    else if(!el.validity.valid)msg=el.dataset.msg||el.validationMessage;
    else if(el.dataset.past!==undefined&&el.value&&new Date(el.value)>new Date())msg='Enter a date in the past';
    else if(el.dataset.future!==undefined&&el.value&&new Date(el.value)<new Date())msg='Enter a date in the future';
    else if(el.dataset.after&&el.value&&el.value<=$('#'+el.dataset.after).value)msg='Enter a date after your arrival date';
    if(old)old.remove();
    f.classList.toggle('bad',!!msg);
    if(msg){
      el.setAttribute('aria-invalid','true');
      var e=document.createElement('span');e.className='err';e.id=(el.id||el.name)+'-err';e.textContent=msg;f.appendChild(e);
      el.setAttribute('aria-describedby',e.id);first=first||el;
    }else{el.removeAttribute('aria-invalid');el.removeAttribute('aria-describedby')}
  });
  if(first)first.focus();
  return !first;
}
function answers(form,target){
  target.textContent='';
  $$('.field',form).forEach(function(f){
    var els=$$('input,select,textarea',f),el=els[0];
    if(!el||el.type==='checkbox')return;
    if(el.type==='radio')el=els.filter(function(x){return x.checked})[0];
    var v=!el?'':el.tagName==='SELECT'?(el.value&&el.options[el.selectedIndex].text):el.type==='radio'?el.closest('label').textContent.trim():el.value;
    if(!v)return;
    var dt=document.createElement('dt'),dd=document.createElement('dd');
    dt.textContent=$('.q,label',f).firstChild.textContent.trim();dd.textContent=v;target.append(dt,dd);
  });
}
$$('form[data-wizard]').forEach(function(form){
  var parts=$$('[data-step]',form),marks=$$('.steps li'),at=0,done=$('#done');
  form.noValidate=true;
  function go(n,focus){
    at=n;
    parts.forEach(function(p,j){p.hidden=j!==n});
    marks.forEach(function(m,j){m.className=j<n?'done':j===n?'now':'';j===n?m.setAttribute('aria-current','step'):m.removeAttribute('aria-current')});
    $('[data-back]',form).hidden=n===0;
    $('[type=submit]',form).textContent=n===parts.length-1?'Complete application':'Continue';
    if(n===parts.length-1)answers(form,$('.review',form));
    if(focus){var l=$('legend',parts[n]);l.tabIndex=-1;l.focus();window.scrollTo(0,$('.steps').offsetTop-20)}
  }
  $('[data-back]',form).addEventListener('click',function(){go(at-1,true)});
  form.addEventListener('submit',function(e){
    e.preventDefault();
    if(!check(parts[at]))return;
    if(at<parts.length-1)return go(at+1,true);
    answers(form,$('.review',done));
    form.hidden=true;$('.steps').hidden=true;done.hidden=false;done.focus();window.scrollTo(0,0);
  });
  go(0);
});
$$('form[data-simple]').forEach(function(form){
  var given={};
  form.noValidate=true;
  form.addEventListener('submit',function(e){
    e.preventDefault();if(!check(form))return;
    var d=$('#done');
    var results=$$('[data-result]',d);
    if(results.length){
      /* Equal chance of each result. A reference keeps its result until the page is reloaded. */
      var ref=$('input',form).value.toUpperCase();
      if(!(ref in given))given[ref]=Math.floor(Math.random()*results.length);
      results.forEach(function(r,n){r.hidden=n!==given[ref]});
    }
   d.hidden=false;d.focus();if(form.dataset.simple==='hide')form.hidden=true;
  });
});
$$('[data-print]').forEach(function(b){b.addEventListener('click',function(){window.print()})});
})();
