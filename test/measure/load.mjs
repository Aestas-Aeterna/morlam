// Plays a song in the real studio and reports sound load, gaps, dropped notes and frames. Last number: how many times slower the page's CPU is made.
// node test/measure/load.mjs . song.morlam startCycle seconds slower
import puppeteer from 'puppeteer-core'; import fs from 'node:fs'; import path from 'node:path';
const [lang, song, start='8', secs='20', thr='1', prof]=process.argv.slice(2);
const { startStudio } = await import(path.resolve(lang,'server.mjs'));
const { url, close } = await startStudio({ port: 0 });
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--autoplay-policy=no-user-gesture-required','--window-size=1280,820','--js-flags=--expose-gc'], defaultViewport:{width:1280,height:780} });
const page = await browser.newPage();
const sk=[]; let T0=0; let late=0, skip=0, still=0; const errs={};
page.on('console', m=>{const t=m.text(); if(/in the past/.test(t))late++; else if(/skip query/.test(t)){skip++;sk.push(Date.now())} else if(/still loading/.test(t))still++; else if(m.type()==='error'||/error|not found/i.test(t)) errs[t.slice(0,140)]=(errs[t.slice(0,140)]??0)+1;});
page.on('pageerror',e=>errs[e.message]=(errs[e.message]??0)+1);
await page.evaluateOnNewDocument((start)=>{
  let f; Object.defineProperty(window,'initStrudel',{get:()=>f,set:(v)=>{f=(o)=>v(o).then(r=>{window.__repl=r;return r});},configurable:true});
  window.__ir=0; const d=Object.getOwnPropertyDescriptor(ConvolverNode.prototype,'buffer');
  Object.defineProperty(ConvolverNode.prototype,'buffer',{get:d.get,set(b){ if(!(this.context instanceof OfflineAudioContext)) window.__ir++; d.set.call(this,b);}});
  window.__wn={}; const W=window.AudioWorkletNode; window.AudioWorkletNode=class extends W{constructor(c,n,o){super(c,n,o);window.__wn[n]=(window.__wn[n]??0)+1;}};
  window.__fr=[]; let last=0; const tick=(t)=>{ if(last)window.__fr.push(t-last); last=t; requestAnimationFrame(tick)}; requestAnimationFrame(tick);
  window.__lt=[]; new PerformanceObserver(l=>{for(const e of l.getEntries())window.__lt.push(e.duration)}).observe({entryTypes:['longtask']});
}, +start);
const cdp=await page.createCDPSession(); await cdp.send('WebAudio.enable'); const ctxs=[]; cdp.on('WebAudio.contextCreated',e=>{ if(e.context.contextType==='realtime')ctxs.push(e.context.contextId)}); cdp.on('WebAudio.contextWillBeDestroyed',e=>{const i=ctxs.indexOf(e.contextId); if(i>=0)ctxs.splice(i,1)});
for (const x of (process.env.X??'').split(',').filter(Boolean)) await page.evaluateOnNewDocument({
 noconv:()=>{const c=AudioNode.prototype.connect;AudioNode.prototype.connect=function(d,...a){if(d instanceof ConvolverNode)return d;return c.call(this,d,...a)}},
 nosaw:()=>{const c=AudioNode.prototype.connect;AudioNode.prototype.connect=function(d,...a){if(this instanceof AudioWorkletNode&&this.parameters?.get('voices'))return d;return c.call(this,d,...a)}},
 nobiq:()=>{const c=AudioNode.prototype.connect;AudioNode.prototype.connect=function(d,...a){if(this instanceof BiquadFilterNode)return d;return c.call(this,d,...a)}},
}[x]);
await page.goto(url); await page.waitForFunction('window.__ready === true',{timeout:60000});
if(+thr>1) await page.emulateCPUThrottling(+thr);
const err=await page.evaluate(async(s,start)=>{ const E=window.__studio; E.editor.set(s); 
  await initAudio(); const sch=window.__repl.scheduler; await E.run(); // warm run, then jump to the wanted bar
  const cyc=+start; sch.checkpoint={cycles:cyc,seconds:sch.clock.getPhase()}; sch.lastEnd=cyc; sch.num_ticks_since_checkpoint=0;
  return window.__evalError&&String(window.__evalError.message??window.__evalError)}, fs.readFileSync(song,'utf8'), start);
if(err) console.log('ERR',err);
await new Promise(r=>setTimeout(r,4000));      // samples load
late=skip=still=0; T0=Date.now(); sk.length=0; await page.evaluate(()=>{window.__fr.length=0;window.__lt.length=0;window.__ir=0;if(window.__engine)window.__engine.waits=0;for(const k in window.__wn)delete window.__wn[k]; const p=getAudioContext().playbackStats; window.__p0=p&&{d:p.underrunDuration,e:p.underrunEvents};});
if(prof){ await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval',{interval:500}); await cdp.send('Profiler.start'); }
const caps=[]; const t0=Date.now(); while(Date.now()-t0<secs*1000){ await new Promise(r=>setTimeout(r,250)); for(const c of ctxs){ try{ const r=await cdp.send('WebAudio.getRealtimeData',{contextId:c}); caps.push(r.realtimeData.renderCapacity)}catch{} } }
if(prof){ const {profile}=await cdp.send('Profiler.stop'); fs.writeFileSync(prof,JSON.stringify(profile)); }
const r=await page.evaluate(()=>{const ctx=getAudioContext(),p=ctx.playbackStats;return{fr:window.__fr,lt:window.__lt,ir:window.__ir,wn:window.__wn,base:ctx.baseLatency,outl:ctx.outputLatency,sr:ctx.sampleRate,cyc:getTime(),waits:window.__engine?.waits,un:p&&window.__p0&&{sec:p.underrunDuration-window.__p0.d,events:p.underrunEvents-window.__p0.e}}});
const s=a=>[...a].sort((x,y)=>x-y), q=(a,f)=>a.length?s(a)[Math.min(a.length-1,Math.floor(a.length*f))]:0;
console.log(JSON.stringify({song:path.basename(song),thr:+thr,cyc:r.cyc?.toFixed(0),audioLoad:{mean:+(100*caps.reduce((a,b)=>a+b,0)/caps.length).toFixed(0),p90:+(100*q(caps,.9)).toFixed(0),max:+(100*q(caps,1)).toFixed(0)},underrun:r.un,late,skip,waits:r.waits,still,irRebuilds:r.ir,fps:+(1000*r.fr.length/r.fr.reduce((a,b)=>a+b,0)).toFixed(0),frameP95:+q(r.fr,.95).toFixed(0),frameMax:+q(r.fr,1).toFixed(0),longTasks:r.lt.length,longMax:+q(r.lt,1).toFixed(0),worklets:r.wn,base:r.base,sr:r.sr,errs,skipAt:sk.map(x=>x-T0)}));
await browser.close(); await close(); process.exit(0);
