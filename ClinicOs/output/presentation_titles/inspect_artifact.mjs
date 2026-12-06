import fs from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
const runtimeModules='C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1130-87-0_26.1130.87.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules';
const {FileBlob,PresentationFile}=await import(pathToFileURL(path.join(runtimeModules,'@oai/artifact-tool/dist/artifact_tool.mjs')).href);
const presentation=await PresentationFile.importPptx(await FileBlob.load('C:/Users/PC/Desktop/Rapport_projet_cloud/Design sans titre.pptx'));
const snapshot=await presentation.inspect({select:'$.slides[*]',include:['id','index','layout','elements.id','elements.kind','elements.name','elements.text','elements.position','elements.style']});
await fs.writeFile(new URL('./artifact_inventory.json',import.meta.url),JSON.stringify(snapshot.records,null,2));
console.log(JSON.stringify({slides:presentation.slides.items.length,masters:presentation.masters.items.length,records:snapshot.records.slice(0,2)}));
