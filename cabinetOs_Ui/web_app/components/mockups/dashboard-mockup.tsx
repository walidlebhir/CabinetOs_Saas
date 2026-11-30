import { Bell, Search, CalendarDays, UsersRound, Stethoscope, ArrowUpRight, MoreHorizontal, Check, ChevronDown } from "lucide-react";
import { SidebarPreview } from "@/components/mockups/sidebar-preview";
import { BarChart } from "@/components/mockups/charts";
import { cn } from "@/lib/utils";
const STATS = [
 {label:"Rendez-vous",value:"24",detail:"prévus aujourd’hui",icon:CalendarDays,color:"text-medos-teal bg-medos-frost"},
 {label:"Patients suivis",value:"128",detail:"dans le cabinet",icon:UsersRound,color:"text-violet-600 bg-violet-50"},
 {label:"Consultations",value:"18",detail:"terminées aujourd’hui",icon:Stethoscope,color:"text-teal-700 bg-teal-50"},
];
const APPOINTMENTS = [
 {initials:"SA",name:"Sara A.",time:"09:00",type:"Consultation générale",confirmed:true},
 {initials:"YE",name:"Yassine E.",time:"09:30",type:"Consultation de suivi",confirmed:false},
 {initials:"NB",name:"Nadia B.",time:"10:15",type:"Contrôle annuel",confirmed:true},
];
/** Illustration marketing uniquement : les chiffres ci-dessous sont fictifs. */
export function DashboardMockup({className}: {className?:string}) {
 return <div className={cn("overflow-hidden rounded-xl border border-medos-line bg-card text-medos-navy",className)}>
  <div className="flex"><SidebarPreview/><div className="min-w-0 flex-1">
   <div className="flex h-12 items-center justify-between gap-3 border-b border-medos-line bg-card px-5"><span className="inline-flex items-center gap-2 text-[9px] text-medos-slate"><Search className="h-3.5 w-3.5"/>Rechercher un patient…</span><span className="flex items-center gap-3"><Bell className="h-3.5 w-3.5 text-medos-slate"/><span className="h-5 w-px bg-medos-line"/><span className="flex h-6 w-6 items-center justify-center rounded-full bg-medos-frost text-[8px] font-semibold text-medos-teal">AB</span><ChevronDown className="h-3 w-3 text-medos-slate"/></span></div>
   <div className="space-y-4 bg-medos-mist/60 p-4 sm:p-5">
    <div className="flex items-center justify-between gap-3"><div><p className="text-[8px] font-semibold uppercase tracking-widest text-medos-teal">Votre cabinet en un regard</p><p className="mt-1 text-lg font-semibold tracking-tight">Tableau de bord</p><p className="mt-1 text-[9px] text-medos-slate">Bienvenue. Voici le programme de votre journée.</p></div><span className="flex items-center gap-1.5 rounded-lg border border-medos-line bg-card px-2.5 py-2 text-[9px] text-medos-slate"><CalendarDays className="h-3 w-3"/>Aujourd’hui</span></div>
    <div className="grid grid-cols-3 gap-3">{STATS.map(stat=><div key={stat.label} className="rounded-xl border border-medos-line bg-card p-3"><div className="flex items-center justify-between gap-2"><p className="text-[9px] text-medos-slate">{stat.label}</p><span className={cn("rounded-lg p-1.5",stat.color)}><stat.icon className="h-3.5 w-3.5"/></span></div><p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums">{stat.value}</p><p className="mt-1 text-[8px] text-medos-slate">{stat.detail}</p></div>)}</div>
    <div className="grid gap-3 md:grid-cols-[1.5fr_1fr]">
     <div className="rounded-xl border border-medos-line bg-card p-4"><div className="flex items-center justify-between"><div><p className="text-[11px] font-semibold">Activité de la semaine</p><p className="mt-1 text-[8px] text-medos-slate">Répartition des rendez-vous</p></div><MoreHorizontal className="h-4 w-4 text-medos-slate"/></div><div className="mx-auto mt-3 max-w-[300px]"><BarChart data={[12,19,14,24,18,9,4]} labels={["Lun","Mar","Mer","Jeu","Ven","Sam","Dim"]}/></div></div>
     <div className="flex flex-col justify-between rounded-xl border border-medos-teal/15 bg-medos-frost/60 p-4"><div><span className="inline-flex rounded-lg bg-card p-2 text-medos-teal"><CalendarDays className="h-4 w-4"/></span><p className="mt-3 text-[11px] font-semibold">Une journée bien organisée</p><p className="mt-2 text-[9px] leading-relaxed text-medos-slate">Votre agenda et votre équipe réunis au même endroit.</p></div><div className="mt-4 flex items-center gap-2 border-t border-medos-line pt-3 text-[9px] text-medos-teal"><Check className="h-3 w-3"/>18 consultations terminées</div></div>
    </div>
    <div className="overflow-hidden rounded-xl border border-medos-line bg-card"><div className="flex items-center justify-between border-b border-medos-line px-4 py-3"><p className="text-[11px] font-semibold">Prochains rendez-vous</p><span className="flex items-center gap-1 text-[9px] text-medos-teal">Voir l’agenda<ArrowUpRight className="h-3 w-3"/></span></div><table className="w-full text-left text-[9px]"><caption className="sr-only">Exemple de rendez-vous — données fictives</caption><thead className="bg-medos-mist/60 text-[8px] text-medos-slate"><tr><th className="px-4 py-2 font-medium">Patient</th><th className="px-3 py-2 font-medium">Horaire</th><th className="px-3 py-2 font-medium">Motif</th><th className="px-3 py-2 font-medium">Statut</th></tr></thead><tbody>{APPOINTMENTS.map(row=><tr key={row.name} className="border-t border-medos-line/60"><td className="px-4 py-2.5"><span className="flex items-center gap-2"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-medos-frost text-[8px] font-semibold text-medos-teal">{row.initials}</span><span className="font-medium">{row.name}</span></span></td><td className="px-3 py-2.5 tabular-nums">{row.time}</td><td className="px-3 py-2.5 text-medos-slate">{row.type}</td><td className="px-3 py-2.5"><span className={cn("inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-1 text-[8px] font-medium",row.confirmed?"bg-medos-success-soft text-medos-success":"bg-medos-warning-soft text-medos-warning")}><span className="h-1 w-1 rounded-full bg-current"/>{row.confirmed?"Confirmé":"En attente"}</span></td></tr>)}</tbody></table></div>
   </div>
  </div></div>
 </div>;
}
