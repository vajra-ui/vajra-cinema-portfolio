let context:AudioContext|undefined,master:GainNode;
export async function toggleAudio(on:boolean){
 if(!on){if(context)await context.suspend();return}
 if(!context){context=new AudioContext();master=context.createGain();master.gain.value=.1;master.connect(context.destination);
 for(const hz of [73.42,110,146.83]){const o=context.createOscillator(),g=context.createGain();g.gain.value=.13;o.frequency.value=hz;o.type='sine';o.connect(g);g.connect(master);o.start()}}
 await context.resume()
}
export function cue(type:'gate'|'step'|'ui'){
 if(!context||context.state!=='running')return;const a=context,o=a.createOscillator(),g=a.createGain(),d=type==='gate'?1.2:.13;
 o.type=type==='gate'?'triangle':'sine';o.frequency.setValueAtTime(type==='ui'?520:type==='gate'?84:72,a.currentTime);o.frequency.exponentialRampToValueAtTime(type==='ui'?680:34,a.currentTime+d);g.gain.setValueAtTime(type==='gate'?.65:.28,a.currentTime);g.gain.exponentialRampToValueAtTime(.001,a.currentTime+d);o.connect(g);g.connect(master);o.start();o.stop(a.currentTime+d)
}
