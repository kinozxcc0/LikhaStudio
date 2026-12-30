const editor=$('code'),painted=$('highlight');
function highlight(){
 const src=editor.value;painted.replaceChildren();editor.classList.toggle('plain',src.length>30000);if(src.length>30000)return;
 let at=0;
 const rx=/"(?:[^"\\]|\\.)*"|-?\b\d+(?:\.\d+)?\b|true|false|null/g;
 for(const m of src.matchAll(rx)){
 painted.append(src.slice(at,m.index));const tok=document.createElement('span');
 tok.className=m[0][0]==='"'?(/^\s*:/.test(src.slice(m.index+m[0].length,m.index+m[0].length+8))?'key':'val'):'num';
 tok.textContent=m[0];painted.append(tok);at=m.index+m[0].length
 }
 painted.append(src.slice(at)+'\n');moveCode()
}
function moveCode(){painted.scrollTop=editor.scrollTop;painted.scrollLeft=editor.scrollLeft}
editor.onscroll=moveCode;
function codeState(err=''){
 $('live').textContent=err?'Check JSON':'Live preview';$('live').style.color=err?'#ffb269':'';
 $('feedback').textContent=err
}
editor.oninput=()=>{
 highlight();clearTimeout(pending);stop();msg();
 pending=setTimeout(()=>{
 try{
 const next=take(),old=data.scenes;
 const diff=next.scenes.findIndex((r,i)=>JSON.stringify(r)!==JSON.stringify(old[i]));
 let pos=t;dropSample(next);data=next;build();paintFrame(diff<0?min(total,pos):shots[diff].start+shots[diff].seconds*.45);codeState()
 }catch(e){codeState(e.message)}
 },320)
};
function toggleCode(show){$('pad').hidden=!show;$('toggle').textContent=show?'Hide code':'Show code';$('toggle').setAttribute('aria-expanded',String(show));if(show)moveCode()}
$('toggle').onclick=()=>toggleCode($('pad').hidden);
const dialog=$('storyDialog'),draft=$('draft');
$('paste').onclick=()=>{stop();$('issue').textContent='';dialog.showModal();draft.focus()};
for(const field of [draft,editor])field.addEventListener('paste',e=>{
 const text=e.clipboardData?.getData('text/plain');
 if(!text||text.length<4000)return;
 e.preventDefault();
 const start=field.selectionStart,end=field.selectionEnd;
 field.value=field.value.slice(0,start)+text+field.value.slice(end);
 const cursor=start===0?0:start+text.length;
 field.setSelectionRange(cursor,cursor);if(!cursor)field.scrollTop=field.scrollLeft=0;
 field.dispatchEvent(new Event('input',{bubbles:true}))
});
draft.oninput=()=>{$('issue').textContent=''};
$('discard').onclick=()=>dialog.close();
$('apply').onclick=()=>{
 try{
 const src=draft.value.trim().replace(/^`{3}(?:json)?\s*|\s*`{3}$/gi,'');
 take(src);editor.value=src;toggleCode(true);editor.scrollTop=editor.scrollLeft=0;
 if(sampleOn)setAudio(null,'No audio selected');
 if(generate()){dialog.close();draft.value='';$('issue').textContent='';editor.setSelectionRange(0,0);editor.focus({preventScroll:true});editor.scrollTop=editor.scrollLeft=0;moveCode()}
 }catch(e){$('issue').textContent=e.message}
};
editor.addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();generate(true)}});
for(const label of document.querySelectorAll('label.btn'))label.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();label.querySelector('input').click()}};

