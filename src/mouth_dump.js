const m=require('/mnt/project-files/alphabet-workbook/src/mouths.js');
const o={};for(const L of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'){o[L]={name:m.NAME[L].map(k=>m.mouth(k)),sound:m.soundMouth(L),tip:String(m.TIP[L]||'')}}
require('fs').writeFileSync('/tmp/mouths.json',JSON.stringify(o));
