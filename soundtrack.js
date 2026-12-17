import pcm from './chess-pcm.json'
const hz=48000
const sounds=Object.fromEntries(Object.entries(pcm).map(([key,base64])=>{
 const bytes=Uint8Array.from(atob(base64),c=>c.charCodeAt(0))
 const buffer=new AudioBuffer({length:bytes.length/2,sampleRate:hz,numberOfChannels:1})
 buffer.copyToChannel(Float32Array.from(new Int16Array(bytes.buffer),x=>x/32768),0)
 return [key,buffer]
}))
export function cue(m){
 return m.isMate||m.san.endsWith('#')?'mate':m.isCheck||m.san.endsWith('+')?'check':m.captured||m.san.includes('x')?'capture':'move'
}
export function soundtrack(moves,{seconds,slots}){
 const events=moves.map(({move},i)=>({
  at:Math.round(slots[i].cue*hz),
  buffer:sounds[cue(move)]
 }))
 // Keep memory independent of the duration, including long games at half speed.
 function block(start,length){
  const buffer=new AudioBuffer({sampleRate:hz,length,numberOfChannels:1})
  const out=buffer.getChannelData(0)
  for(const {at,buffer:sample} of events){
   if(at>=start+length)break
   if(at+sample.length<=start)continue
   const samples=sample.getChannelData(0)
   for(let i=Math.max(0,start-at);i<Math.min(samples.length,start+length-at);i++){
    const fade=Math.min(1,(Math.round(seconds*hz)-at-i)/360)
    out[at+i-start]+=samples[i]*Math.max(0,fade)
   }
  }
  return buffer
 }
 function play(ctx,destination,offset=0){
  const gain=ctx.createGain(),nodes=[]
  gain.connect(destination)
  const base=ctx.currentTime-offset
  for(const {at,buffer} of events){
   if(at/hz<offset)continue
   const source=ctx.createBufferSource()
   source.buffer=buffer;source.connect(gain);source.start(base+at/hz)
   nodes.push(source)
  }
  return ()=>{gain.disconnect();for(const node of nodes)node.stop()}
 }
 return {hz,block,play}
}
