const fs=require('node:fs'),cp=require('node:child_process')
const files=[...new Set(cp.execFileSync('git',['ls-files','--cached','--others','--exclude-standard','-z'],{encoding:'utf8'}).split('\0').filter(Boolean))]
const patterns=[
 ['private key',/-----BEGIN (?:RSA |EC |DSA |OPENSSH )?PRIVATE KEY-----/],
 ['GitHub credential',/\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,})\b/],
 ['cloud access key',/\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/],
 ['API credential',/\bsk-(?:proj-)?[A-Za-z0-9_-]{32,}\b/],
 ['credential in URL',/https?:\/\/[^\s\/@]+:[^\s\/@]+@/],
 ['personal absolute path',/[CD]:[\\/]Users[\\/](?!Public(?:[\\/]|$))[^\\/ \r\n"'<>]+[\\/]/i]
]
let bad=0,checked=0
for(const file of files){
 if(!fs.existsSync(file)||!fs.statSync(file).isFile())continue
 checked++
 if(/(?:^|\/)(?:\.env(?:\..*)?|pass\.txt)$|\.(?:p12|pfx|jks|keystore|pem|key)$/i.test(file)&&!file.endsWith('.env.example')){console.error(file+': prohibited credential file');bad++}
 const bytes=fs.readFileSync(file)
 if(bytes.includes(0))continue
 const text=bytes.toString('utf8')
 for(const [label,re] of patterns)if(re.test(text)){console.error(file+': '+label+' detected (value redacted)');bad++}
}
console.log('Checked '+checked+' files. '+bad+' potential secret or local-path findings.')
if(bad)process.exitCode=1
