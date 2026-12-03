// Direct tap playback avoids relying only on compact native controls on phones.
export function mountAudioPlayback(root,{translate=s=>s}={}){
 for(const audio of root.querySelectorAll('audio')){
  if(audio.dataset.playbackReady||audio.dataset.readAloudFile!==undefined)continue;
  audio.dataset.playbackReady='true';audio.setAttribute('playsinline','');
  if(audio.preload==='none')audio.preload='metadata';
  const controls=document.createElement('div');controls.className='audio-touch-controls';
  const button=document.createElement('button');button.type='button';button.className='secondary audio-touch-play';button.textContent=translate('播放录音');
  const status=document.createElement('span');status.className='audio-playback-status';status.setAttribute('role','status');
  const fallback=document.createElement('a');fallback.textContent=translate('单独打开录音');fallback.className='text-link';fallback.target='_blank';fallback.rel='noopener';fallback.hidden=true;fallback.href=audio.currentSrc||audio.getAttribute('src')||'';
  controls.append(button,status,fallback);audio.after(controls);
  let timeout;
  const clear=()=>{clearTimeout(timeout);timeout=undefined;};
  const showError=()=>{clear();button.textContent=translate('重试播放');fallback.hidden=false;status.textContent=translate(audio.error?.code===4?'录音无法加载，请重试或单独打开。':'录音加载失败，请检查网络后重试。');};
  const loading=()=>{status.textContent=translate('正在加载录音…');clear();timeout=setTimeout(()=>{if(!audio.paused&&audio.readyState<3){status.textContent=translate('加载较慢，请检查网络，或单独打开录音。');fallback.hidden=false;}},12000);};
  button.onclick=()=>{
   if(!audio.paused&&!audio.ended){audio.pause();return;}
   fallback.hidden=true;loading();
   // No await before play(): it must remain directly inside the user gesture.
   if(audio.error)audio.load();
   try{const promise=audio.play();promise?.catch(error=>{if(error.name==='AbortError')return;clear();button.textContent=translate('重试播放');status.textContent=translate(error.name==='NotAllowedError'?'请再次点击播放，或使用浏览器打开此页面。':'录音无法播放，请重试或单独打开。');fallback.hidden=false;});}catch{showError();}
  };
  audio.addEventListener('waiting',loading);
  audio.addEventListener('playing',()=>{clear();status.textContent='';button.textContent=translate('暂停录音');fallback.hidden=true;});
  const stopped=()=>{clear();button.textContent=translate('播放录音');if(!audio.error)status.textContent='';};
  audio.addEventListener('pause',stopped);audio.addEventListener('ended',stopped);audio.addEventListener('error',showError);
 }
}

export function mountHostedReadAloud(button,src,{stop=()=>{},translate=s=>s}={}){
 const audio=document.createElement('audio');audio.src=src;audio.preload='none';audio.hidden=true;audio.dataset.readAloudFile='true';audio.setAttribute('playsinline','');
 const status=document.createElement('span');status.className='read-aloud-status';status.setAttribute('role','status');
 const link=document.createElement('a');link.href=src;link.target='_blank';link.rel='noopener';link.className='text-link';link.textContent=translate('单独打开录音');link.hidden=true;
 button.after(audio,status,link);button.dataset.hostedSpeech='true';button.setAttribute('aria-pressed','false');
 const reset=()=>{button.textContent=translate('合成朗读');button.setAttribute('aria-pressed','false');};
 const failed=()=>{reset();status.textContent=translate('录音无法播放，请重试或单独打开。');link.hidden=false;};
 button.onclick=()=>{
  if(!audio.paused&&!audio.ended){audio.pause();return;}
  stop();status.textContent='';link.hidden=true;button.textContent=translate('正在加载录音…');
  if(audio.error)audio.load();
  try{audio.play()?.catch(error=>{if(error.name!=='AbortError')failed();});}catch{failed();}
 };
 audio.addEventListener('playing',()=>{button.textContent=translate('停止朗读');button.setAttribute('aria-pressed','true');status.textContent='';link.hidden=true;});
 audio.addEventListener('pause',reset);audio.addEventListener('ended',reset);audio.addEventListener('error',failed);
 return audio;
}
