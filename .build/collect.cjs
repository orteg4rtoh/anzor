// Build-time list of fixed dialogue only. No saves or personal data are read.
const fs=require('fs'),vm=require('vm')
const between=(file,from,to)=>{
 const source=fs.readFileSync(file+'.js','utf8')
 const a=source.indexOf(from),b=source.indexOf(to,a)
 if(a<0||b<0)throw Error(from)
 return source.slice(a,b)+'\n'
}
const script=fs.readFileSync('dorm-lines.js','utf8')+'\n'+fs.readFileSync('lines.js','utf8')+'\n'+[
 ['game','const replies=', '\n'],['story','const stories=','const stage='],
 ['social','const banter=','function contacts'],['market','const presents=','const goods='],
 ['missions','const chapters=','const chapter='],['quiz','const questions=','function mix'],
 ['cinema','const reel=','function opening']
].map(a=>between(...a)).join('\n')
const lines=[]
function add(name,text){if(!name||!text)throw Error(name+': '+text);lines.push([name,text])}
vm.runInNewContext(script+`
for(const parts of Object.values(dormLines))for(const pair of parts)add(...pair)
for(const [i,[name,q]] of Object.entries(stories).entries()){
 for(const line of [q[1],q[2],q[5],replies[i+1],...friendLines,...banter[name]])add(name,line)
 for(const mission of chapters[name]||[]){add(name,mission.dialogue);add(name,mission.reply)}
}
for(const row of presents)add(row[3],row[4])
for(const line of Object.values(foreman).flat())add('Коля',line)
for(const line of guestLines)add('Дудочка',line)
for(const line of teacherLines)add('Пугина',line)
for(const q of questions)add('Пугина',q[1])
add('Настя',breakup);add('Вова',vovaThanks)
for(const [ending,shots] of [reel,...endings.slice(1)].entries()){
 for(const [index,shot] of shots.entries())for(const part of voiceParts(ending,index,shot[3]))add(...part)
}`,{add})
fs.writeFileSync('script.json',JSON.stringify(lines,null,1))
console.log(lines.length,'voice lines')
