import { LayoutDashboard, CalendarDays, UsersRound, FolderHeart, Settings2, HeartPulse } from "lucide-react";
import { cn } from "@/lib/utils";
const ITEMS = [
 {label:"Vue d’ensemble",icon:LayoutDashboard,active:true},
 {label:"Rendez-vous",icon:CalendarDays,active:false},
 {label:"Patients",icon:UsersRound,active:false},
 {label:"Dossiers patients",icon:FolderHeart,active:false},
];
export function SidebarPreview() {
 return <aside aria-label="Exemple de navigation" className="flex w-40 shrink-0 flex-col justify-between border-r border-medos-line bg-card p-3">
  <div><div className="flex items-center gap-2 px-2 py-3"><span className="flex h-7 w-7 items-center justify-center rounded-lg bg-medos-teal text-primary-foreground"><HeartPulse className="h-4 w-4"/></span><span className="text-sm font-semibold text-medos-navy">Med<span className="text-medos-teal">OS</span></span></div>
   <div className="mt-5"><p className="mb-3 px-2 text-[8px] font-semibold uppercase tracking-widest text-medos-slate">Espace cabinet</p><div className="space-y-1">{ITEMS.map(({label,icon:Icon,active})=><span key={label} className={cn("flex items-center gap-2 rounded-lg px-2 py-2.5 text-[10px] font-medium",active?"bg-medos-frost text-medos-teal":"text-medos-slate")}><Icon className="h-3.5 w-3.5"/>{label}</span>)}</div></div>
  </div><div className="mt-8"><span className="flex items-center gap-2 px-2 py-3 text-[10px] text-medos-slate"><Settings2 className="h-3.5 w-3.5"/>Paramètres</span><div className="flex items-center gap-2 rounded-lg border border-medos-line bg-medos-mist/50 p-2"><span className="flex h-7 w-7 items-center justify-center rounded-full bg-medos-frost text-[9px] font-semibold text-medos-teal">CN</span><div><p className="text-[10px] font-semibold text-medos-navy">Cabinet Nord</p><p className="mt-0.5 text-[8px] text-medos-slate">Administration</p></div></div></div>
 </aside>;
}
