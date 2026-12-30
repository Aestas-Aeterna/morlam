// Renders part of a song with fixed randomness, to compare two versions of Morlam: node test/measure/render.mjs FOLDER song startCycle seconds out.f32
// then node test/measure/difference.mjs a.f32 b.f32. Render the old version twice first: that difference is the error of the measurement.
import puppeteer from 'puppeteer-core'; import fs from 'node:fs'; import path from 'node:path';
const [lang,song,start,secs,outf]=process.argv.slice(2); const { startStudio } = await import(path.resolve(lang,'server.mjs')); const { url, close } = await startStudio({ port: 0 });
const browser = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--autoplay-policy=no-user-gesture-required'], protocolTimeout:280000 });
const page = await browser.newPage(); page.on('pageerror',e=>console.log('pageerror',e.message)); const er={}; page.on('console',m=>{const t=m.text(); if(/rror/.test(t))er[t.slice(0,100)]=(er[t.slice(0,100)]??0)+1});
await page.evaluateOnNewDocument(()=>{ let f; Object.defineProperty(window,'initStrudel',{get:()=>f,set:(v)=>{f=(o)=>v(o).then(r=>{window.__repl=r;return r});},configurable:true}); });
await page.evaluateOnNewDocument((o)=>{window.__only=o?o.split(','):null; let s=77; Math.random=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}; const c=BaseAudioContext.prototype.createBuffer; BaseAudioContext.prototype.createBuffer=function(...a){s=77;return c.apply(this,a)}},process.env.ONLY??''); await page.goto(url); await page.waitForFunction('window.__ready === true',{timeout:60000});
const r=await page.evaluate(async(code,start,secs)=>{
  const E=window.__studio; E.editor.set(code); await initAudio(); await E.run(); if(window.__evalError) return 'ERR '+window.__evalError.message;
  const sch=__repl.scheduler, pat=sch.pattern, cps=sch.cps; sch.clock.stop(); window.requestAnimationFrame=()=>0; await new Promise(r=>setTimeout(r,200));
  const W=0.05*cps; // load samples
  for(const h of pat.queryArc(start,start+secs*cps,{_cps:cps})){ const v=h.value; try{ const s=v.bank?v.bank+'_'+v.s:v.s,d=getSound(s)?.data; if(d?.type==='sample'&&d.samples) await loadBuffer(getSampleInfo({...v,s},d.samples).url,getAudioContext(),s) }catch(e){} }
  const SR=44100, off=new OfflineAudioContext(2,Math.ceil((secs+1)*SR),SR);
  await off.audioWorklet.addModule('data:text/javascript,'+encodeURIComponent('Math.random=()=>0.37;'));
  if(window.__engine){ Object.defineProperty(AudioContext,Symbol.hasInstance,{value:()=>true}); await window.__engine.prepare(off); }
  setAudioContext(off); const Ctl=getSuperdoughAudioController().constructor; setSuperdoughAudioController(new Ctl(off)); await initAudio();
  let gen=0; const cv=Object.getOwnPropertyDescriptor(ConvolverNode.prototype,'buffer'); const R=BaseAudioContext.prototype.createReverb; let pend=0;
  const g0=AudioContext.prototype; const seeded=()=>{let s=77;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}};
  const all=[]; let b=start; for(let i=1;b<start+secs*cps;i++){const e=start+i*W; all.push([(i-1)*.05,pat.queryArc(b,e,{_cps:cps,cyclist:'cyclist'}).filter(h=>h.hasOnset()).sort((x,y)=>x.part.begin.valueOf()-y.part.begin.valueOf())]); b=e;}
  let notes=0; const play=async(hs)=>{ for(const h of hs){ notes++; h.ensureObjectValue?.(); if(__only&&!__only.includes(h.value.s))continue; (window.__ss??={})[h.value.s]=1; try{ await superdough(h.value,(h.whole.begin.valueOf()-start)/cps+0.1,h.duration/cps,cps,h.whole.begin.valueOf()) }catch(e){ console.log('Error '+e.message) } } };
  let done; const sync=new Set(); let k=0;
  const batches=[]; for(let i=0;i<all.length;i+=5) batches.push([all[i][0],all.slice(i,i+5).flatMap(a=>a[1])]);
  await play(batches.shift()[1]); await new Promise(r=>setTimeout(r,2500));
  for(const [t,hs] of batches) off.suspend(Math.max(0,t-0.01)).then(async()=>{ await play(hs); await new Promise(r=>setTimeout(r,60)); off.resume(); });
  const buf=await off.startRendering(); const L=buf.getChannelData(0),Rr=buf.getChannelData(1); const u=new Uint8Array(L.length*8); u.set(new Uint8Array(L.buffer,L.byteOffset,L.length*4),0); u.set(new Uint8Array(Rr.buffer,Rr.byteOffset,L.length*4),L.length*4);
  let s=''; for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768)); return {ss:Object.keys(window.__ss),notes,b64:btoa(s)};
},fs.readFileSync(song,'utf8'),+start,+secs);
if(typeof r==='string')console.log(r); else {fs.writeFileSync(outf,Buffer.from(r.b64,'base64')); console.log(path.basename(lang),path.basename(song),r.notes,'notes',process.env.ONLY?'':r.ss.join(),JSON.stringify(er).slice(0,300));}
await browser.close(); await close(); process.exit(0);
