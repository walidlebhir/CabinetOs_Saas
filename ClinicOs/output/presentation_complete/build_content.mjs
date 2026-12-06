import fs from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';

const work=path.dirname(fileURLToPath(import.meta.url));
const runtime='C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1130-87-0_26.1130.87.0_x64__3k8sg7r9htsxt/dependencies';
process.env.RUNTIME_NODE_MODULES=path.join(runtime,'node/node_modules');
const skill='C:/Users/PC/.codex/plugins/cache/openai-primary-runtime/presentations/26.1130.10127/skills/presentations';
const {FileBlob,PresentationFile}=await import(pathToFileURL(path.join(runtime,'node/node_modules/@oai/artifact-tool/dist/artifact_tool.mjs')).href);
const {makeNativeBulletParagraphs,makeSpeakerNotesParagraphs}=await import(pathToFileURL(path.join(skill,'container_tools/artifact_tool_utils.mjs')).href);
const source='C:/Users/PC/Desktop/Rapport_projet_cloud/Presentation_ClinicOs_IaC_Titres.pptx';
const manifest=JSON.parse(await fs.readFile(path.join(work,'../rapport_cloud_work/manifest.json'),'utf8'));
const assets=new Map(manifest.map(a=>[a.id,a]));
const deck=await PresentationFile.importPptx(await FileBlob.load(source));
const snapshot=await deck.inspect({select:'$.slides[*]',include:['id','index','elements.id','elements.name','elements.text','elements.style']});
const records=snapshot.records;
const imageUsage=[];
const blue='#246A98',ink='#17242D',muted='#4D626E';

function textbox(slide,name,text,position,size=26,options={}){
 const shape=slide.shapes.add({geometry:'textbox',name,position,fill:options.fill??'none',line:{fill:'none',width:0}});
 shape.text=text;
 shape.text.style={typeface:options.family??'Poppins',fontSize:`${size}pt`,bold:options.bold??false,color:options.color??ink,alignment:options.align??'left',verticalAlignment:'top',autoFit:'none',wrap:'square',insets:0};
 return shape;
}
function bullets(slide,items,position,size=26,spacing=18){
 const p=makeNativeBulletParagraphs(items,{marginLeftPoints:30,hangingPoints:21,spaceAfterPoints:spacing});
 for(const paragraph of p) paragraph.paragraphStyle={...(paragraph.paragraphStyle??{}),bulletCharacter:'•',bulletSizePercent:110000};
 const shape=textbox(slide,'Body',p,position,size);
 for(const item of items){const colon=item.indexOf(' :'); if(colon>0&&colon<25)shape.text.get(item.slice(0,colon)).bold=true;}
 return shape;
}
async function capture(slide,slideNumber,id,box,{crop=null,caption=null}={}){
 const a=assets.get(id); let w=a.width,h=a.height;
 if(crop){w*=1-crop.left-crop.right;h*=1-crop.top-crop.bottom;}
 const scale=Math.min(box.width/w,box.height/h);
 const position={left:box.left+(box.width-w*scale)/2,top:box.top+(box.height-h*scale)/2,width:w*scale,height:h*scale};
 const bytes=await fs.readFile(a.path);
 slide.images.add({blob:bytes,contentType:'image/png',alt:`Capture du projet : ${a.group}/${a.name}`,fit:'contain',position,...(crop?{crop}:{})});
 if(caption)textbox(slide,'Figure caption',caption,{left:box.left,top:box.top+box.height+14,width:box.width,height:60},17,{color:muted});
 imageUsage.push({slide:slideNumber,id,path:a.path,crop});
}
function notes(slide,cues,sources){slide.speakerNotes.text=makeSpeakerNotesParagraphs({cues,sources});}
for(const r of records){
 const title=r.elements.find(e=>e.name==='Title')??r.elements.find(e=>e.text);
 for(const e of r.elements)if(e.id!==title.id)deck.delete(e.id);
 const t=deck.resolve(title.id);
 if(r.index>0&&r.index<12){
  t.position={left:300,top:120,width:1460,height:130};
  t.text.style={typeface:'Oswald Bold',fontSize:'48pt',bold:true,color:'#000000',alignment:'left',verticalAlignment:'middle',autoFit:'none',wrap:'none',insets:0};
 }
}

// 1. Couverture : la présentation reste centrée sur l'IaC.
{
 const s=deck.slides.items[0];
 textbox(s,'Subtitle','ClinicOs, automatisation du socle AWS avec Terraform',{left:160,top:700,width:1580,height:100},25,{color:muted});
 notes(s,['Présenter ClinicOs comme un cas d’usage SaaS. Le sujet principal est la création et l’évolution de son infrastructure avec Terraform.'],['Rapport_ClinicOs_Infrastructure_Cloud.pdf, introduction et chapitres 2 à 5.']);
}
// 2. Contexte et question de recherche.
{
 const s=deck.slides.items[1];
 bullets(s,['SaaS médical : une plateforme commune pour plusieurs cabinets','Besoin : héberger le service et protéger ses accès','Objectif : automatiser les changements AWS'],{left:160,top:335,width:600,height:545},26,20);
 await capture(s,2,1,{left:820,top:345,width:960,height:540});
 textbox(s,'Panel heading','Comment rendre les déploiements AWS reproductibles et leurs changements traçables ?',{left:320,top:935,width:1430,height:90},23,{bold:true,color:blue});
 notes(s,['Le cabinet constitue le locataire métier du SaaS. La mutualisation de l’infrastructure demande des contrôles applicatifs entre cabinets.','La capture montre un affichage historique en HTTP. Elle ne démontre ni un service encore actif ni une qualification de production.'],[assets.get(1).path,'ClinicOs/description_project.md ; infrastructure/main.tf.']);
}
// 3. Déclaration et paramétrage.
{
 const s=deck.slides.items[2];
 bullets(s,['Décrire les ressources AWS dans des fichiers HCL','Paramétrer les environnements avec des variables','Versionner le code et les providers','Examiner un plan avant toute application'],{left:160,top:330,width:650,height:595},26,20);
 await capture(s,3,17,{left:960,top:300,width:740,height:570},{caption:'Exemple de variables du module réseau'});
 notes(s,['Terraform exprime un état souhaité. Les références entre ressources permettent de calculer les dépendances.','La région, le nom du projet et l’environnement sont des entrées. La séparation des environnements exige aussi des états distincts.'],[assets.get(17).path,'infrastructure/variables.tf ; infrastructure/main.tf.']);
}
// 4. Vue d'ensemble.
{
 const s=deck.slides.items[3];
 await capture(s,4,33,{left:160,top:275,width:1600,height:565});
 bullets(s,['ALB public et tâches applicatives dans les sous-réseaux privés','PostgreSQL, Redis et S3 pour les données et les documents','ECR, Secrets Manager et CloudWatch comme services de support'],{left:320,top:865,width:1440,height:170},22,7);
 notes(s,['Le dessin représente des relations logiques. S3 et ECR sont des services régionaux, pas des machines dans les sous-réseaux dessinés.','Le web passe par Next.js. Ses rewrites transmettent les appels à l’origine du backend. Les listeners du prototype sont HTTP 80 et 8080.'],[assets.get(33).path,'infrastructure/network/main.tf ; deployment/alb.tf et ecs.tf ; cabinetOs_Ui/web_app/next.config.ts.']);
}
// 5. Modules locaux.
{
 const s=deck.slides.items[4];
 bullets(s,['bootstrap/ : préparer le stockage de l’état','network/ : créer le VPC et le routage','deployment/ : provisionner les services AWS','main.tf : relier les modules par leurs sorties'],{left:160,top:320,width:900,height:610},28,25);
 await capture(s,5,11,{left:1270,top:285,width:400,height:635},{caption:'Fichiers du module deployment'});
 notes(s,['Les fichiers .tf d’un même dossier forment un seul module. Leur nom ne fixe pas l’ordre de création.','Expliquer une dépendance concrète : module.network.vpc_id devient une entrée du module deployment. Les caches .terraform visibles dans la capture sont des fichiers générés.'],[assets.get(11).path,'infrastructure/main.tf ; infrastructure/network/outputs.tf.']);
}
// 6. Réseau.
{
 const s=deck.slides.items[5];
 bullets(s,['VPC 10.0.0.0/16 réparti sur deux zones de disponibilité','Six sous-réseaux : publics, applicatifs et données','Routes et Security Groups contrôlent les communications'],{left:160,top:285,width:1590,height:190},25,12);
 await capture(s,6,25,{left:240,top:490,width:1440,height:485});
 notes(s,['Le module définit deux sous-réseaux de chaque catégorie. Les applications utilisent les sous-réseaux privés ; la base utilise ceux de données.','La NAT est unique. Deux zones réseau ne suffisent pas à garantir une redondance de tous les services. Les CIDR des sous-réseaux sont fixés dans les valeurs locales.'],[assets.get(25).path,'infrastructure/network/main.tf ; infrastructure/deployment/security-groups.tf.']);
}
// 7. Services effectivement décrits.
{
 const s=deck.slides.items[6];
 bullets(s,['ECS Fargate : frontend Next.js et API Spring Boot','RDS PostgreSQL : données relationnelles','Redis : cache du backend','S3 et ECR : documents et images Docker'],{left:160,top:335,width:560,height:590},26,20);
 await capture(s,7,21,{left:810,top:330,width:950,height:245},{crop:{left:.22,top:.18,right:.02,bottom:.48},caption:'ECR : deux dépôts privés'});
 await capture(s,7,23,{left:810,top:665,width:950,height:250},{crop:{left:380/1917,top:195/1030,right:47/1917,bottom:608/1030},caption:'ElastiCache : vue du cache Redis'});
 notes(s,['ECS reçoit les identifiants des sous-réseaux, les URLs ECR et les ARN des secrets par références Terraform.','Les captures établissent des observations historiques. Les valeurs par défaut demandent une tâche par service, un RDS sans Multi-AZ et un Redis sans basculement automatique.'],[assets.get(21).path,assets.get(23).path,'infrastructure/deployment/ecs.tf ; rds.tf ; redis.tf ; s3.tf ; ecr.tf.']);
}
// 8. State et bootstrap.
{
 const s=deck.slides.items[7];
 bullets(s,['State : associer le code aux ressources AWS','S3 : conserver un état versionné et chiffré','Verrou natif S3 : éviter les écritures concurrentes','Bootstrap : préparer ce stockage avant le module principal'],{left:160,top:330,width:590,height:605},26,20);
 await capture(s,8,15,{left:820,top:355,width:940,height:495},{caption:'Capture historique du bootstrap, avec table DynamoDB'});
 textbox(s,'Panel heading','Backend actuel : use_lockfile = true',{left:820,top:945,width:940,height:55},22,{color:blue,bold:true});
 notes(s,['Le bootstrap visible ajoute cinq ressources. La table DynamoDB appartient au mécanisme historique ; le backend principal utilise aujourd’hui le verrou natif S3.','Le state et les plans peuvent contenir des secrets. Ils restent privés. Distinguer le bucket de state du bucket de documents. Changer environment ne suffit pas sans choisir la clé de backend correcte.'],[assets.get(15).path,'infrastructure/bootstrap/main.tf ; infrastructure/backend.hcl.example ; infrastructure/README.md.']);
}
// 9. Cycle et preuve d'apply.
{
 const s=deck.slides.items[8];
 bullets(s,['init : préparer le provider et le backend','validate : vérifier la configuration','plan : examiner les changements prévus','apply : exécuter le plan retenu','outputs : récupérer les coordonnées des services'],{left:160,top:325,width:570,height:635},25,16);
 textbox(s,'Panel heading','90 ressources ajoutées dans cet apply',{left:805,top:320,width:960,height:120},30,{bold:true,color:blue});
 await capture(s,9,12,{left:800,top:475,width:980,height:405});
 textbox(s,'Figure caption','Sorties disponibles pour les étapes de déploiement',{left:800,top:915,width:980,height:65},18,{color:muted});
 notes(s,['Le compteur de 90 correspond à l’exécution principale photographiée. Une règle IAM ou une règle réseau compte aussi comme ressource Terraform.','Un apply réussi ne prouve pas la santé durable de l’application. Un second plan sans modifications inattendues serait nécessaire pour documenter la convergence.'],[assets.get(12).path,'infrastructure/outputs.tf.']);
}
// 10. CI/CD.
{
 const s=deck.slides.items[9];
 bullets(s,['CI : tests backend, build frontend et validation Terraform','OIDC : obtenir des identifiants AWS temporaires','CD : publier les images ECR puis appliquer le plan','Vérification finale : attendre la stabilité ECS'],{left:160,top:320,width:570,height:635},25,19);
 await capture(s,10,5,{left:780,top:325,width:1010,height:610},{caption:'Exécution de livraison terminée avec succès'});
 notes(s,['Le workflow CD appelle la CI et attend sa réussite avant de livrer. Il lit les outputs d’une infrastructure déjà provisionnée.','Le workflow actuel construit les images, utilise le SHA comme tag, puis effectue un plan et un apply uniques. Les tags ECR restent mutables dans la configuration.'],[assets.get(5).path,'.github/workflows/ci.yaml ; .github/workflows/cd.yaml ; infrastructure/github-oidc.tf.']);
}
// 11. Analyse des preuves.
{
 const s=deck.slides.items[10];
 bullets(s,['Provisionnement et livraison aboutis dans les captures','Deux tâches visibles dans CloudWatch à un instant','Difficulté observée : suppression du bucket hors Terraform','Les captures correspondent à différentes étapes'],{left:160,top:325,width:570,height:635},25,18);
 await capture(s,11,16,{left:810,top:315,width:950,height:300},{crop:{left:0,top:0,right:0,bottom:.38},caption:'Dérive détectée par Terraform'});
 await capture(s,11,20,{left:810,top:700,width:950,height:230},{crop:{left:580/1917,top:210/1025,right:72/1917,bottom:372/1025},caption:'Observation ponctuelle du calcul conteneurisé'});
 notes(s,['La capture du plan signale un bucket supprimé hors Terraform. Elle illustre la détection de dérive, pas une absence de changements.','Le cluster ECS vide d’une autre capture correspond à une étape intermédiaire. La vue CloudWatch avec deux tâches et la fin de pipeline sont d’autres observations. Aucune disponibilité continue ni latence de charge n’est déduite.'],[assets.get(16).path,assets.get(20).path,assets.get(12).path,assets.get(5).path]);
}
// 12. Limites et suite.
{
 const s=deck.slides.items[11];
 bullets(s,['HTTPS : ajouter ACM et un listener sécurisé','IAM : réduire les permissions de déploiement','Résilience : tester la restauration et la redondance','SaaS : vérifier les refus d’accès entre cabinets'],{left:160,top:330,width:600,height:630},26,20);
 textbox(s,'Panel heading','Point à renforcer : l’exposition HTTP',{left:835,top:350,width:920,height:95},25,{bold:true,color:blue});
 await capture(s,12,19,{left:825,top:505,width:940,height:330},{crop:{left:331/1917,top:594/1032,right:267/1917,bottom:57/1032},caption:'Extrait des listeners HTTP du prototype'});
 notes(s,['Le groupe autorise 443, mais le code ne définit pas de listener HTTPS. L’ouverture d’un port ne constitue pas une terminaison TLS.','Le rôle GitHub contient des familles de permissions larges. Le réseau partagé ne prouve pas l’isolation des cabinets : prévoir des tests négatifs sur les données, le cache et les documents.','L’autoscaling, les alarmes et les exercices de reprise restent des perspectives, pas des résultats établis.'],[assets.get(19).path,'infrastructure/deployment/alb.tf ; security-groups.tf ; rds.tf ; redis.tf ; infrastructure/github-oidc.tf.']);
}
{
 const s=deck.slides.items[12];
 textbox(s,'Subtitle','Questions et échanges',{left:160,top:650,width:1400,height:100},28,{color:blue});
 notes(s,['Inviter le jury à revenir sur une dépendance Terraform, la gestion du state ou l’interprétation des preuves.'],['Présentation fondée sur le code du projet et les captures fournies dans Rapport_projet_cloud/images_secren_short/.']);
}
await fs.mkdir(path.join(work,'build'),{recursive:true});
await (await PresentationFile.exportPptx(deck)).save(path.join(work,'build/content-export.pptx'));
await fs.writeFile(path.join(work,'image_usage.json'),JSON.stringify(imageUsage,null,2));
await fs.writeFile(path.join(work,'content-inspect.json'),JSON.stringify((await deck.inspect({select:'$.slides[*]',include:['id','index','elements.id','elements.name','elements.text','elements.position','notes.text']})).records,null,2));
console.log(JSON.stringify({slides:deck.slides.items.length,captures:imageUsage.length,uniqueCaptures:new Set(imageUsage.map(x=>x.id)).size,candidate:path.join(work,'build/content-export.pptx')}));
