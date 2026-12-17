const fs=require('node:fs')
// Geometry in the 158-unit squares of the supplied board reference.
const shapes={
 P:[
  ['M39 141C39 107 63 121 68 88H57L55 80 68 72A20 20 0 1 1 90 72L103 80 101 88H90C95 121 119 107 119 141Z',
   'M79 35Q110 58 86 73L100 82V88H90Q96 113 108 115Q79 103 71 88H89L90 82 79 74Q98 62 79 35Z',
   'M43 137Q43 121 55 116Q67 109 69 93Q71 114 57 121Q45 128 43 137M59 79L68 72Q47 51 76 37Q57 53 72 72Z'],
 ],
 R:[
  ['M47 123L53 63H105L111 123Z','M65 64Q98 63 100 121H114V62Z','M55 66L51 113 60 70Z'],
  ['M42 34Q49 31 57 31L60 45H67L69 28Q79 26 89 28L91 45H98L101 31Q110 31 117 34L115 56Q114 63 105 66Q79 62 53 66Q44 64 43 56Z',
   'M42 47Q54 61 102 59Q113 58 111 30H120V70H42Z','M44 34H49L50 55 46 50Z']
 ],
 N:[
  ['M49 123Q54 106 74 90Q83 83 80 70Q71 84 56 84Q52 84 48 91Q45 96 36 92L29 88Q22 84 27 76L42 55Q46 51 48 43L57 34Q57 22 62 19Q65 17 75 30Q111 34 121 66Q129 89 117 123Z',
   'M96 36Q125 69 89 119L122 122Q137 56 96 36M28 82Q36 89 46 86L55 78Q73 75 81 65L81 75 61 85 48 96 30 92Z',
   'M29 79L47 55 52 44 61 35 63 22 67 29 65 38 56 47 51 57ZM55 114Q80 88 86 83Q83 96 69 104Z'],
 ],
 B:[
  ['M57 119C25 86 51 48 69 35C57 21 81 4 88 25Q66 52 71 82H85Q86 57 94 41Q132 79 103 119Z',
   'M82 12L89 26Q66 54 71 82H65Q60 53 78 27ZM105 50Q116 92 86 116L108 121Q132 85 105 50Z',
   'M49 93Q42 64 71 38Q52 69 49 93M73 83H86L93 48 91 87H74Z']
 ],
 Q:[
  ['M49 119L29 68A13 13 0 1 1 45 59L57 70 56 45A13 13 0 1 1 74 40L79 58 85 40A13 13 0 1 1 103 45L101 70 114 59A13 13 0 1 1 130 68L109 119Z',
   'M107 120H84L126 63Q141 58 128 43Q151 54 131 69ZM101 21Q105 39 95 41L96 75 102 70 104 45Q121 35 101 21ZM56 45Q43 31 59 20Q53 33 62 41L61 73 56 69Z',
   'M23 60Q19 45 36 45Q26 49 23 60M32 69L39 70 55 116H50Z']
 ],
 K:[
  ['M46 119C-6 82 25 33 70 49V41H60V25H70V14H88V25H98V41H88V49C133 33 164 82 112 119Z M68 97V75C52 62 35 73 50 88L60 97Z M90 97V75C106 62 123 73 108 88L98 97Z',
   'M113 47Q158 72 95 120L116 121Q166 65 113 47M64 76Q42 64 55 88L61 99 45 90 36 73 57 63 68 71ZM90 74Q120 57 115 82L103 67Z',
   'M24 86Q15 45 64 50Q24 52 24 86M72 16H85V19H76V26H72Z']
 ]
}
const base=['M35 141V134Q35 120 48 118Q79 114 110 118Q123 120 123 134V141Z',
 'M40 125Q78 114 102 121Q117 122 118 136H33V145H127V114H48Z',
 'M38 132Q38 119 56 120Q42 124 38 132']
for(const side of ['w','b'])for(const [kind,parts] of Object.entries(shapes)){
 const [fill,edge,shade,light]=side==='w'?['#fafafa','#464645','#dcdcdc','#fff']:['#565556','#252424','#414042','#6e6d6e']
 let svg='<svg xmlns="http://www.w3.org/2000/svg" width="316" height="316" viewBox="0 0 158 158">'
 const paths=kind==='P'?parts:[...parts,base]
 svg+='<g fill="#181510" opacity=".13" transform="translate(0 3)">'+paths.map(([d])=>'<path fill-rule="evenodd" d="'+d+'" stroke="#181510" stroke-width="4"/>').join('')+'</g>'
 paths.forEach(([d,shadow,highlight],i)=>{
  svg+='<clipPath id="p'+i+'"><path clip-rule="evenodd" d="'+d+'"/></clipPath>'
  svg+='<g clip-path="url(#p'+i+')"><rect width="158" height="158" fill="'+fill+'"/><path fill="'+shade+'" d="'+shadow+'"/><path fill="'+light+'" d="'+highlight+'"/></g>'
  svg+='<path d="'+d+'" fill="none" stroke="'+edge+'" stroke-width="3.8" stroke-linejoin="round"/>'
 })
 if(kind==='N')svg+='<path fill="'+edge+'" d="M56 53Q60 40 68 46Q72 52 56 53"/>'
 fs.writeFileSync('public/pieces/'+side+kind+'.svg',svg+'</svg>')
}
