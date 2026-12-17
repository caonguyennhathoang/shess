import {BufferTarget,CanvasSource,Output,Mp4OutputFormat,WebMOutputFormat,canEncodeVideo,AudioBufferSource,canEncodeAudio} from 'mediabunny'

export async function encode(canvas,seconds,paint,signal,track){
 const frameRate=30,frames=Math.round(seconds*frameRate)
 const config={width:canvas.width,height:canvas.height,bitrate:3500000,frameRate}
 for(const codec of ['avc','vp9','vp8']){
  signal.throwIfAborted()
  if(!await canEncodeVideo(codec,config).catch(()=>false))continue
  const mp4=codec==='avc',target=new BufferTarget()
  const audioCodec=mp4?'aac':'opus'
  if(track&&!await canEncodeAudio(audioCodec,{numberOfChannels:1,sampleRate:track.hz,bitrate:96000}).catch(()=>false))continue
  const output=new Output({target,format:mp4?new Mp4OutputFormat():new WebMOutputFormat()})
  const source=new CanvasSource(canvas,{codec,bitrate:config.bitrate,keyFrameInterval:2})
  output.addVideoTrack(source,{frameRate})
  const audio=track&&new AudioBufferSource({codec:audioCodec,bitrate:96000})
  if(audio)output.addAudioTrack(audio)
  try{
   await output.start()
   for(let i=0;i<frames;i++){
    signal.throwIfAborted()
    paint(i===frames-1?1:i/(frameRate*seconds))
    await source.add(i/frameRate,1/frameRate)
    if(audio&&i%15===0){
     const step=track.hz/frameRate
     await audio.add(track.block(i*step,Math.min(15,frames-i)*step))
    }
    if(i%15===0)await new Promise(resolve=>setTimeout(resolve,0))
   }
   await output.finalize()
   const ext=mp4?'mp4':'webm'
   return new File([target.buffer],'VanCo.'+ext,{type:'video/'+ext})
  }catch(e){
   await output.cancel().catch(()=>{})
   signal.throwIfAborted()
   console.warn(codec,e)
  }
 }
 // Older WebViews may expose MediaRecorder without WebCodecs.
 if(!canvas.captureStream||!window.MediaRecorder)throw Error('Thiết bị chưa hỗ trợ mã hóa video.')
 const mime=['video/mp4;codecs=avc1.42001f'+(track?',mp4a.40.2':''),'video/webm;codecs=vp8'+(track?',opus':'')].find(x=>MediaRecorder.isTypeSupported(x))
 if(!mime)throw Error('Thiết bị chưa hỗ trợ định dạng video này.')
 const stream=canvas.captureStream(frameRate),parts=[]
 let context,dest,stopSounds
 try{
  if(track){
   context=new AudioContext({sampleRate:track.hz})
   await context.resume()
   dest=context.createMediaStreamDestination()
   stream.addTrack(dest.stream.getAudioTracks()[0])
  }
  signal.throwIfAborted()
  const recorder=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:config.bitrate})
  await new Promise((resolve,reject)=>{
   let id,start
   const stop=()=>{cancelAnimationFrame(id);if(recorder.state!=='inactive')recorder.stop()}
   recorder.ondataavailable=e=>{if(e.data.size)parts.push(e.data)}
   recorder.onstop=resolve
   recorder.onerror=e=>{stop();reject(e.error)}
   signal.addEventListener('abort',stop,{once:true})
   function tick(now){
    const pos=Math.min(1,(now-start)/(seconds*1000))
    paint(pos)
    if(pos===1)stop()
    else id=requestAnimationFrame(tick)
   }
   paint(0);recorder.start(1000);start=performance.now()
   if(track)stopSounds=track.play(context,dest)
   id=requestAnimationFrame(tick)
  })
  signal.throwIfAborted()
  if(!parts.length)throw Error('Không ghi được video.')
  const type=mime.split(';')[0]
  return new File(parts,'VanCo.'+type.split('/')[1],{type})
 }finally{stopSounds?.();context?.close();stream.getTracks().forEach(t=>t.stop())}
}

export async function deliver(file,share,signal){
 if(window.VanCo){
  const host=window.VanCo
  if(!host.beginMovie?.(file.name.split('.').pop()))throw Error('Không tạo được tệp. Hãy kiểm tra dung lượng trống.')
  try{
   const size=192*1024
   for(let at=0;at<file.size;at+=size){
    signal.throwIfAborted()
    const data=await new Promise((resolve,reject)=>{
     const reader=new FileReader()
     reader.onload=()=>resolve(reader.result.split(',')[1])
     reader.onerror=()=>reject(reader.error)
     reader.readAsDataURL(file.slice(at,at+size))
    })
    if(!host.movieChunk(data))throw Error('Không ghi được video.')
   }
   signal.throwIfAborted()
   if(!host.finishMovie(share))throw Error('Không mở được video.')
   return 'Đã tạo video.'
  }catch(e){host.cancelMovie();throw e}
 }
 if(share&&navigator.canShare?.({files:[file]})){
  await navigator.share({files:[file],title:'Ván Cờ'})
  return 'Đã mở chia sẻ.'
 }
 const a=document.createElement('a')
 a.download=file.name;a.href=URL.createObjectURL(file)
 document.body.append(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(a.href),60000)
 return share?'Đã tải video để bạn gửi.':'Đã gửi video đến trình tải xuống.'
}
