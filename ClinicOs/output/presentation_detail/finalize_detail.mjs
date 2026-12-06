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
const reference='C:/Users/PC/Desktop/Rapport_projet_cloud/Design sans titre.pptx';
const revision=process.argv[2]??'v1';
await fs.mkdir(path.join(work,'final'),{recursive:true});
const result=await finalizePresentation({
 workspaceDir:work,candidatePath:path.join(work,'build/presentation-ready.pptx'),finalPath:path.join(work,`final/Presentation_ClinicOs_IaC_Detaillee_${revision}.pptx`),
 requestedSlideCount:26,sourceTemplatePath:reference,sourcePresentationPath:'C:/Users/PC/Desktop/Rapport_projet_cloud/Presentation_ClinicOs_IaC_Complete.pptx',
 requiredNativeTableOwnerSlides:[8,11,13,15,16,17,19,20],requiredNativeChartOwnerSlides:[],
 pythonExecutable:process.env.RUNTIME_PYTHON,
 integrityValidatorPath:path.join(skill,'container_tools/inspect_presentation_package_integrity.py'),
 layoutValidatorPath:path.join(skill,'container_tools/inspect_presentation_layout_geometry.py'),
 layoutArgs:['--expected-slide-size-emu','18288000,10287000','--cover-role','preserve','--validate-bullet-geometry',...[8,11,13,15,16,17,19,20].flatMap(n=>['--require-native-table-slide',String(n)])],
 fontPolicy:{basis:'reference',families:['Poppins','Oswald Bold'],referencePath:reference,referenceSha256:crypto.createHash('sha256').update(await fs.readFile(reference)).digest('hex')},
 verifyArtifactToolImport:true,receiptPath:path.join(work,`build/validation-${revision}.json`),
});
console.log(JSON.stringify({finalPath:result.finalPath,checks:result.packageIntegrity.status,slides:result.presentationLayout.slide_count,warnings:result.presentationLayout.warning_count}));


