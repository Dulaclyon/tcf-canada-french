import assert from 'node:assert/strict';
import {audioRange} from '../server/audio-range.mjs';
import {mountAudioPlayback,mountHostedReadAloud} from '../audio-playback.js';
assert.deepEqual(audioRange('bytes=0-1',100),{start:0,end:1,status:206});
assert.deepEqual(audioRange('bytes=20-',100),{start:20,end:99,status:206});
assert.deepEqual(audioRange('bytes=-20',100),{start:80,end:99,status:206});
assert.deepEqual(audioRange('bytes=-999',100),{start:0,end:99,status:206});
assert.deepEqual(audioRange('bytes=0-999',100),{start:0,end:99,status:206});
for(const bad of ['bytes=100-','bytes=50-20','bytes=-0'])assert.equal(audioRange(bad,100).status,416);
assert.equal(audioRange(undefined,100).status,200);
class Element extends EventTarget{
 constructor(){super();this.children=[];this.dataset={};this.attributes={};this.classList={add(){}};}
 append(...children){this.children.push(...children);}
 setAttribute(k,v){this.attributes[k]=v;}
 getAttribute(k){return this.attributes[k];}
 after(...nodes){this.controls=nodes[0];this.afterNodes=nodes;}
}
globalThis.document={createElement:()=>new Element()};
const audio=new Element();Object.assign(audio,{preload:'none',currentSrc:'/test.m4a',paused:true,ended:false,readyState:4,error:null,playCalls:0,loadCalls:0});
audio.play=function(){this.playCalls++;this.paused=false;this.dispatchEvent(new Event('playing'));return Promise.resolve();};
audio.pause=function(){this.paused=true;this.dispatchEvent(new Event('pause'));};
audio.load=function(){this.loadCalls++;this.error=null;};
const root={querySelectorAll:()=>[audio]};mountAudioPlayback(root);mountAudioPlayback(root);
assert.equal(audio.preload,'metadata');assert.equal(audio.controls.children.length,3);
const [button,status,fallback]=audio.controls.children;
button.onclick();assert.equal(audio.playCalls,1,'play must be invoked synchronously inside the tap');assert.equal(button.textContent,'暂停录音');
button.onclick();assert(audio.paused);assert.equal(button.textContent,'播放录音');
audio.play=function(){return Promise.reject({name:'NotAllowedError'});};button.onclick();await Promise.resolve();assert(status.textContent.includes('再次点击'));assert.equal(fallback.hidden,false);
audio.error={code:4};audio.dispatchEvent(new Event('error'));assert(status.textContent.includes('无法加载'));
audio.play=function(){this.paused=false;this.dispatchEvent(new Event('playing'));return Promise.resolve();};button.onclick();assert.equal(audio.loadCalls,1);assert.equal(fallback.hidden,true);audio.pause();
console.log('Mobile audio passed: synchronous tap playback, retry/error feedback, no duplicate controls, pause, and media byte-range responses.');

const readButton=new Element();let stops=0;
const file=mountHostedReadAloud(readButton,'/speech-audio/basics/test.m4a',{stop:()=>stops++});
Object.assign(file,{paused:true,ended:false,error:null,play(){this.paused=false;this.dispatchEvent(new Event('playing'));return Promise.resolve();},pause(){this.paused=true;this.dispatchEvent(new Event('pause'));}});
readButton.onclick();assert.equal(stops,1);assert.equal(file.paused,false);assert.equal(readButton.textContent,'停止朗读');
readButton.onclick();assert.equal(file.paused,true);assert.equal(readButton.textContent,'合成朗读');
assert.equal(typeof globalThis.speechSynthesis,'undefined','Hosted playback works without any device speech API');
console.log('Hosted Read aloud plays and pauses directly without SpeechSynthesis.');
