"""Build portable French Read aloud recordings locally with an installed macOS voice."""
import concurrent.futures,json,pathlib,subprocess,tempfile
root=pathlib.Path(__file__).resolve().parents[1]
records=json.loads((root/'speech-audio/catalogue.json').read_text())
def generate(item):
 key,record=item;plan=record['plan'];folder=root/'speech-audio'/record['section'];folder.mkdir(parents=True,exist_ok=True);target=folder/(key+'.m4a')
 if target.exists() and target.stat().st_size>1000:return
 text=(' [[slnc '+str(plan['pause'])+']] ').join(plan['segments'])
 with tempfile.TemporaryDirectory(prefix='fwr-read-aloud-') as tmp:
  source=pathlib.Path(tmp)/'speech.txt';source.write_text(text)
  aiff=pathlib.Path(tmp)/'speech.aiff'
  subprocess.run(['say','-v','Amélie','-r',str(round(175*plan['rate'])),'-f',str(source),'-o',str(aiff)],check=True,stdout=subprocess.DEVNULL)
  subprocess.run(['afconvert','-f','m4af','-d','aac','-b','48000',str(aiff),str(target)],check=True,stdout=subprocess.DEVNULL)
with concurrent.futures.ThreadPoolExecutor(max_workers=3) as executor:list(executor.map(generate,records.items()))
manifest={key:'./speech-audio/'+record['section']+'/'+key+'.m4a' for key,record in records.items()}
(root/'speech-recordings.js').write_text('export const speechRecordings='+json.dumps(manifest,ensure_ascii=False,separators=(',',':'))+';\n')
print(f'Generated {len(records)} French Read aloud audio files.')
