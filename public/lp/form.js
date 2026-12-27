(function(){
/* SETTINGS: fill these in before going live */
var CALENDLY_URL = '';   // e.g. https://calendly.com/your-name/strategy-call
var LEAD_ENDPOINT = '';  // URL that receives each lead as JSON (POST)
var EMAIL = 'hello@enardigital.com';

var STEPS = [
 {q:'What service are you providing?', fields:[
   ['business_name','Business name','text','Your business name','organization'],
   ['service','Primary service','text','e.g. Roofing','off'],
   ['area','City or service area','text','City, State','address-level2']]},
 {q:'What is your monthly revenue?', key:'monthly_revenue', options:['Under $10,000','$10,000–$29,999','$30,000–$99,999','$100,000+']},
 {q:'What is holding you back from generating more revenue?', key:'blocker', options:['Not enough leads','Leads aren’t a good fit','Leads don’t turn into customers','Revenue is too inconsistent','Other']},
 {q:'How much additional monthly revenue are you looking to generate?', key:'extra_revenue', options:['Under $5,000','$5,000–$14,999','$15,000–$49,999','$50,000+']},
 {q:'When are you looking to start?', key:'start', options:['As soon as possible','In the next 30 days','In the next 60–90 days','Just exploring']},
 {q:'Where can we reach you?', hint:'We’ll never share, sell, or rent your personal data. This is for internal use only.', fields:[
   ['full_name','Full name','text','John Smith','name'],
   ['email','Work email','email','name@example.com','email'],
   ['phone','Phone number','tel','(555) 123-4567','tel-national']]},
 {q:'What monthly budget can you realistically set aside to bring in more revenue?', hint:'Include both ad spend and campaign management.', key:'budget', options:['Under $1,000/month','$1,000–$2,999/month','$3,000–$5,999/month','$6,000+/month']},
 {q:'Can you commit to attending at the time you choose?', hint:'On the call, we’ll talk through how you’re getting customers today and what it would take to book more jobs.', key:'commit', options:['Yes, I’ll be there','I’m not ready to pick a time yet.']}
];
var TOTAL = STEPS.length + 1;

function el(tag, attrs, text){
  var n=document.createElement(tag);
  for(var k in attrs||{}) n.setAttribute(k,attrs[k]);
  if(text!=null) n.textContent=text;
  return n;
}

function mount(root){
  var i=0, data={dial_code:'+1'};
  var form=el('form',{novalidate:''}); root.appendChild(form);

  function header(){
    var top=el('div',{'class':'lf-top'});
    top.appendChild(el('span',null,'Step '+(i+1)+' of '+TOTAL));
    top.appendChild(el('span',null,'Free strategy call'));
    var bar=el('div',{'class':'lf-bar'}), fill=el('i'); fill.style.width=((i+1)/TOTAL*100)+'%'; bar.appendChild(fill);
    form.append(top,bar);
  }

  function render(focus){
    form.innerHTML=''; header();
    var s=STEPS[i];
    var q=el('h2',{'class':'lf-q',tabindex:'-1'},s.q); form.appendChild(q);
    if(s.hint) form.appendChild(el('p',{'class':'lf-hint'},s.hint));
    if(s.fields) s.fields.forEach(function(f){
      var label=el('label',{'class':'lf-field'},f[1]);
      var input=el('input',{type:f[2],name:f[0],placeholder:f[3],autocomplete:f[4],maxlength:'120'});
      input.value=data[f[0]]||'';
      input.addEventListener('input',function(){data[f[0]]=input.value});
      if(f[0]==='phone'){
        var row=el('div',{'class':'lf-phone'}), sel=el('select',{'aria-label':'Country code'});
        ['+1','+44','+355','+39','+49','+61'].forEach(function(c){sel.appendChild(el('option',{value:c},c))});
        sel.value=data.dial_code; sel.addEventListener('change',function(){data.dial_code=sel.value});
        row.append(sel,input); label.appendChild(row);
      } else label.appendChild(input);
      form.appendChild(label);
    });
    if(s.options){
      var box=el('div',{'class':'lf-opts',role:'radiogroup','aria-label':s.q});
      var other=el('input',{type:'text',name:'other',placeholder:'Tell us what is holding you back',maxlength:'200','aria-label':'Other reason'});
      other.value=data.blocker_other||''; other.hidden=!(s.key==='blocker'&&data.blocker==='Other');
      other.addEventListener('input',function(){data.blocker_other=other.value});
      s.options.forEach(function(o,n){
        var label=el('label',{'class':'lf-opt'}), r=el('input',{type:'radio',name:s.key,value:o});
        r.checked=data[s.key]===o;
        r.addEventListener('change',function(){data[s.key]=o; other.hidden=!(s.key==='blocker'&&o==='Other')});
        label.append(r,el('b',null,'ABCDE'[n]),el('span',null,o)); box.appendChild(label);
      });
      form.append(box,other);
    }
    form.appendChild(el('p',{'class':'lf-err',role:'alert'}));
    var nav=el('div',{'class':'lf-nav'});
    nav.appendChild(el('button',{type:'submit'},'OK'));
    if(i>0){var back=el('button',{type:'button','class':'lf-back'},'Back'); back.onclick=function(){i--;render(true)}; nav.appendChild(back);}
    form.appendChild(nav);
    if(focus) q.focus();
  }

  /* every step must be valid before the next one shows */
  function problem(){
    var s=STEPS[i];
    if(s.options){
      if(!data[s.key]) return 'Please choose an option to continue.';
      if(s.key==='blocker'&&data.blocker==='Other'&&!(data.blocker_other||'').trim()) return 'Please tell us a little more.';
      return '';
    }
    for(var n=0;n<s.fields.length;n++){
      var f=s.fields[n], v=(data[f[0]]||'').trim();
      if(!v) return 'Please fill in: '+f[1]+'.';
      if(f[0]==='email'&&!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'Please enter a valid email address.';
      if(f[0]==='phone'&&(v.replace(/\D/g,'').length<7||/[^\d\s()+.-]/.test(v))) return 'Please enter a valid phone number.';
    }
    return '';
  }

  function mailto(){
    var body=Object.keys(data).map(function(k){return k.replace(/_/g,' ')+': '+data[k]}).join('\n');
    return 'mailto:'+EMAIL+'?subject='+encodeURIComponent('Free Strategy Call')+'&body='+encodeURIComponent(body);
  }

  function finish(saved){
    i=STEPS.length; form.innerHTML=''; header();
    var ready=data.commit===STEPS[STEPS.length-1].options[0];
    var q=el('h2',{'class':'lf-q',tabindex:'-1'}, ready?'Final Step: pick a time for your free strategy call below 👇':'Thanks. No need to pick a time yet.');
    form.appendChild(q);
    if(ready&&CALENDLY_URL){
      var u=new URL(CALENDLY_URL); u.searchParams.set('name',data.full_name); u.searchParams.set('email',data.email);
      form.appendChild(el('iframe',{src:u.href,title:'Pick a time'}));
    } else if(ready){
      form.appendChild(el('div',{'class':'lf-cal'},'Booking calendar coming soon.'));
    }
    if(!saved){
      var p=el('p',{'class':'lf-hint'},'Your answers have not been sent yet. ');
      p.appendChild(el('a',{href:mailto()},'Email them to us')); form.appendChild(p);
    } else if(!ready) form.appendChild(el('p',{'class':'lf-hint'},'We have your details and will be in touch.'));
    q.focus();
  }

  form.addEventListener('submit',function(e){
    e.preventDefault();
    var msg=problem();
    if(msg){form.querySelector('.lf-err').textContent=msg;return}
    if(i<STEPS.length-1){i++;render(true);return}
    if(!LEAD_ENDPOINT){finish(false);return}
    var btn=form.querySelector('[type=submit]'); btn.disabled=true;
    fetch(LEAD_ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},
      body:JSON.stringify(Object.assign({submitted_at:new Date().toISOString(),page:location.pathname},data))})
      .then(function(r){if(!r.ok)throw 0;finish(true)})
      .catch(function(){finish(false)});
  });

  /* A–E keyboard shortcuts */
  form.addEventListener('keydown',function(e){
    if(/^(text|email|tel)$/.test(e.target.type)||e.ctrlKey||e.metaKey||e.altKey) return;
    var n='abcde'.indexOf(e.key.toLowerCase()), r=form.querySelectorAll('[type=radio]');
    if(e.key.length===1&&n>-1&&r[n]){r[n].click();r[n].focus()}
  });

  render(false);
}
document.querySelectorAll('[data-lead-form]').forEach(mount);
})();
