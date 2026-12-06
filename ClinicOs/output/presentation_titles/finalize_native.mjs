import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {pathToFileURL,fileURLToPath} from 'node:url';
const work=path.dirname(fileURLToPath(import.meta.url));
const runtime='C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1130-87-0_26.1130.87.0_x64__3k8sg7r9htsxt/dependencies';
process.env.RUNTIME_NODE_MODULES=path.join(runtime,'node/node_modules');
process.env.RUNTIME_NODE=path.join(runtime,'node/bin/node.exe');
process.env.RUNTIME_PYTHON=path.join(runtime,'python/python.exe');
const skill='C:/Users/PC/.codex/plugins/cache/openai-primary-runtime/presentations/26.1130.10127/skills/presentations';
const {finalizePresentation}=await import(pathToFileURL(path.join(skill,'container_tools/artifact_tool_utils.mjs')).href);
const source='C:/Users/PC/Desktop/Rapport_projet_cloud/Design sans titre.pptx';
console.log(JSON.stringify(await finalizePresentation({
 workspaceDir:work,candidatePath:path.join(work,'build/template-preserved.pptx'),finalPath:path.join(work,'final/Presentation_ClinicOs_IaC_Titres_v3.pptx'),
 requestedSlideCount:13,sourceTemplatePath:source,sourcePresentationPath:source,
 requiredNativeTableOwnerSlides:[],requiredNativeChartOwnerSlides:[],
 pythonExecutable:process.env.RUNTIME_PYTHON,
 integrityValidatorPath:path.join(skill,'container_tools/inspect_presentation_package_integrity.py'),
 layoutValidatorPath:path.join(skill,'container_tools/inspect_presentation_layout_geometry.py'),
 layoutArgs:['--expected-slide-size-emu','18288000,10287000','--cover-role','preserve'],
 fontPolicy:{basis:'reference',families:['Oswald Bold'],referencePath:source,referenceSha256:crypto.createHash('sha256').update(await fs.readFile(source)).digest('hex')},
 verifyArtifactToolImport:true,receiptPath:path.join(work,'build/native-validation-v3.json'),
})));
