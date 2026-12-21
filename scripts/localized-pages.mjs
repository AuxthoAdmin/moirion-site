import {readFile, writeFile} from 'node:fs/promises';
import {join} from 'node:path';

const editions = {
  en: ['/', 'Moirion — A personal journal for Mac and iPhone', 'Moirion by Auxtho keeps your journal on your device by default. Write without an account or revisit entries with optional local AI. Planned for Q1 2027.'],
  ko: ['/ko', 'Moirion — Mac과 iPhone을 위한 일기 앱', 'Auxtho의 일기 앱 Moirion은 일기를 기본적으로 내 기기에 보관해요. 계정 없이 글을 쓰고 원할 때 기기에서 실행되는 AI와 기록을 돌아볼 수 있어요. 2027년 1분기 출시 예정이에요.'],
  fr: ['/fr', 'Moirion — Un journal intime pour Mac et iPhone', 'Moirion, le journal d’Auxtho, conserve vos notes sur votre appareil par défaut. Écrivez sans compte et relisez vos notes avec une IA locale si vous le souhaitez. Sortie prévue au premier trimestre 2027.']
};
const domain = 'https://moirion.com';
const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');

export async function renderEditions(output) {
  const template = await readFile(join(output,'index.html'),'utf8');
  const script = await readFile(join(output,'assets/notebook.js'),'utf8');
  const translations = JSON.parse(script.split('/* locale-data */')[1].split('/* end-locale-data */')[0]);
  const alternates = [...Object.entries(editions), ['x-default', editions.en]].map(([lang,[path,title,summary]]) =>
    '<link rel="alternate" hreflang="'+lang+'" href="'+domain+path+'" title="'+escape(title)+'" data-summary="'+escape(summary)+'">').join('\n  ');
  for (const [lang,[path,title,description]] of Object.entries(editions)) {
    const url=domain+path;
    let page=template.replace('<title>Moirion — A little space for your day</title>', '<title>'+escape(title)+'</title>')
      .replaceAll('content="Moirion — A little space for your day"', 'content="'+escape(title)+'"')
      .replace(/(<meta (?:name|property)="(?:og:|twitter:)?description" content=")[^"]*/g,(_,tag)=>tag+escape(description))
      .replace('<link rel="canonical" href="https://moirion.com/">','<link rel="canonical" href="'+url+'">\n  '+alternates)
      .replace('property="og:url" content="https://moirion.com/"','property="og:url" content="'+url+'"');
    if(lang!=='en'){
      const strings=translations[lang];
      page=page.replace('<html lang="en">','<html lang="'+lang+'" data-edition="'+lang+'">')
        .replace(/data-copy="(\w+)">([^<]*)</g,(_,key,original)=>{
          if (!strings[key]) throw new Error('Missing translation '+lang+' '+key);
          return 'data-english="'+original.replaceAll('"','&quot;')+'" data-copy="'+key+'">'+escape(strings[key])+'<';
        })
        .replace('The actual app screenshots are available below.',lang==='ko'?'아래에서 실제 앱 화면을 볼 수 있어요.':'Les captures de l’application figurent ci-dessous.')
        .replaceAll('?lang=en&amp;product=Moirion#notes-en', lang==='ko'?'?lang=ko&amp;product=Moirion#notes-ko':'?lang=en&amp;product=Moirion#notes-en')
        .replace('data-home href="https://auxtho.com/"','data-home href="https://auxtho.com/?lang='+(lang==='ko'?'ko':'en')+'"');
    }
    const schema = {'@context':'https://schema.org','@type':'SoftwareApplication','@id':domain+'/#moirion',
      name:'Moirion',url:domain+'/',mainEntityOfPage:url,description,applicationCategory:'LifestyleApplication',
      operatingSystem:['macOS 14 or later','iOS 17 or later'],inLanguage:['en','ko','fr'],
      publisher:{'@type':'Organization',name:'Auxtho Inc.',url:'https://auxtho.com/'}};
    page=page.replace('</head>','  <script type="application/ld+json">'+JSON.stringify(schema).replaceAll('<','\\u003c')+'</script>\n</head>');
    await writeFile(join(output,lang==='en'?'index.html':lang+'.html'),page);
  }
}
