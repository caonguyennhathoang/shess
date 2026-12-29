import {parseGame} from './upstream/src/lib/review/pgn'

export async function importReview(fragment){
 const params=new URLSearchParams(fragment.slice(1)),pgn=params.get('pgn')?.trim()
 if(!pgn||pgn.length>150000)throw Error('Biên bản trống hoặc vượt quá giới hạn nhập.')
 let game
 try{game=parseGame(pgn)}catch{throw Error('Biên bản không hợp lệ hoặc chưa có nước đi.')}
 const id=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(pgn))
 const url='shess:pgn:'+Array.from(new Uint8Array(id),byte=>byte.toString(16).padStart(2,'0')).join('')
 const resultFor=side=>{
  if(game.result==='1/2-1/2')return 'draw'
  if(game.result==='1-0')return side==='w'?'win':'loss'
  if(game.result==='0-1')return side==='b'?'win':'loss'
  return 'unknown'
 }
 return {
  item:{url,pgn,rules:'imported',
   white:{username:game.white.slice(0,80),rating:Number(game.whiteElo)||0,result:resultFor('w')},
   black:{username:game.black.slice(0,80),rating:Number(game.blackElo)||0,result:resultFor('b')}},
  side:params.get('side')==='b'?'b':'w'
 }
}
