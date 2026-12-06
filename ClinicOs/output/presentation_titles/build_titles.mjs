import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {pathToFileURL,fileURLToPath} from 'node:url';

const work=path.dirname(fileURLToPath(import.meta.url));
const runtimeRoot='C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1130-87-0_26.1130.87.0_x64__3k8sg7r9htsxt/dependencies';
process.env.RUNTIME_NODE_MODULES=path.join(runtimeRoot,'node/node_modules');
process.env.RUNTIME_NODE=path.join(runtimeRoot,'node/bin/node.exe');
process.env.RUNTIME_PYTHON=path.join(runtimeRoot,'python/python.exe');
const skill='C:/Users/PC/.codex/plugins/cache/openai-primary-runtime/presentations/26.1130.10127/skills/presentations';
const source='C:/Users/PC/Desktop/Rapport_projet_cloud/Design sans titre.pptx';
const {FileBlob,PresentationFile}=await import(pathToFileURL(path.join(runtimeRoot,'node/node_modules/@oai/artifact-tool/dist/artifact_tool.mjs')).href);
const {finalizePresentation}=await import(pathToFileURL(path.join(skill,'container_tools/artifact_tool_utils.mjs')).href);
const titles=[
  'Infrastructure as Code\npour un SaaS médical',
  'Contexte et problématique',
  'Principe de l’Infrastructure as Code',
  'Architecture AWS retenue',
  'Organisation du code Terraform',
  'Création du réseau par le code',
  'Provisionnement des services',
  'Gestion de l’état Terraform',
  'Cycle de provisionnement',
  'Intégration dans la CI/CD',
  'Résultats et difficultés rencontrées',
  'Bilan, limites et perspectives',
  'Merci pour votre attention',
];
const deck=await PresentationFile.importPptx(await FileBlob.load(source));
const snapshot=await deck.inspect({select:'$.slides[*]',include:['id','index','elements.id','elements.kind','elements.name','elements.text','elements.position','elements.style']});
const audit=[];
for(const record of snapshot.records){
  const textElements=record.elements.filter(e=>e.text?.trim());
  const originalTitle=textElements.reduce((best,item)=>(item.style?.fontSize??0)>(best.style?.fontSize??0)?item:best);
  const preserved=[];
  for(const element of record.elements){
    const p=element.position;
    const corner=element.kind==='shape' && p && p.width>600 && p.width<700 && p.height>400 && p.height<450 && (p.left<0 || p.top<0 || p.left+p.width>1920 || p.top+p.height>1080);
    if(element.id===originalTitle.id || corner){preserved.push(element.id);}else{deck.delete(element.id);}
  }
  const title=deck.resolve(originalTitle.id);
  title.name='Title';
  title.text=titles[record.index];
  title.position=record.index===0
    ? {left:160,top:365,width:1600,height:330}
    : record.index===12
      ? {left:160,top:420,width:1600,height:160}
      : {left:160,top:295,width:1600,height:140};
  title.text.style={fontFamily:'Oswald Bold',fontSize:record.index===0?'68pt':'60pt',bold:true,color:'#000000',alignment:'left',verticalAlignment:'middle',wrap:record.index===0};
  audit.push({slide:record.index+1,title:titles[record.index],preservedElements:preserved.length});
}
const build=path.join(work,'build');
const output=path.join(work,'final');
await fs.mkdir(build,{recursive:true}); await fs.mkdir(output,{recursive:true});
const candidate=path.join(build,'candidate.pptx');
await (await PresentationFile.exportPptx(deck)).save(candidate);
await fs.writeFile(path.join(work,'title_manifest.json'),JSON.stringify(audit,null,2));
const hash=crypto.createHash('sha256').update(await fs.readFile(source)).digest('hex');
const result=await finalizePresentation({
  workspaceDir:work,candidatePath:candidate,finalPath:path.join(output,'Presentation_ClinicOs_IaC_Titres.pptx'),
  requestedSlideCount:13,sourceTemplatePath:source,sourcePresentationPath:source,
  requiredNativeTableOwnerSlides:[],requiredNativeChartOwnerSlides:[],
  pythonExecutable:path.join(runtimeRoot,'python/python.exe'),
  integrityValidatorPath:path.join(skill,'container_tools/inspect_presentation_package_integrity.py'),
  layoutValidatorPath:path.join(skill,'container_tools/inspect_presentation_layout_geometry.py'),
  layoutArgs:['--expected-slide-size-emu','18288000,10287000','--cover-role','preserve'],
  fontPolicy:{basis:'reference',families:['Oswald Bold'],referencePath:source,referenceSha256:hash},
  verifyArtifactToolImport:true,
  receiptPath:path.join(build,'validation.json'),
});
console.log(JSON.stringify(result));
