import { Moon, ChevronDown } from 'lucide-react';
import portrait from '@/assets/portraits.asset.json';
import { roles, type Lang } from '@/lib/mafia';
import { Dialog,DialogContent,DialogTitle,DialogDescription } from '@/components/ui/dialog';
import { Select,SelectTrigger,SelectValue,SelectContent,SelectItem } from '@/components/ui/select';
import type { ReactNode } from 'react';
export function Mark(){return <span className="brand-symbol"><Moon size={26} strokeWidth={1.4}/><span>✦</span></span>}
export function Portrait({index,className=''}:{index:number;className?:string}){return <div role="img" aria-label={roles[index]?.en??'Player'} className={`portrait ${className}`} style={{backgroundImage:`url(${portrait.url})`,backgroundPosition:`${(index%5)*25}% ${index<5?0:100}%`}}/>}
export function Modal({open,onClose,title,description,children,lang}:{open:boolean;onClose:()=>void;title:string;description:string;children:ReactNode;lang:Lang}){return <Dialog open={open} onOpenChange={v=>{if(!v)onClose()}}><DialogContent dir={lang==='ar'?'rtl':'ltr'} className="mafia-modal"><DialogTitle>{title}</DialogTitle><DialogDescription>{description}</DialogDescription>{children}</DialogContent></Dialog>}
export function Choice({label,value,options,onChange}:{label:string;value:string;options:[string,string][];onChange:(v:string)=>void}){return <label className="field"><span>{label}</span><Select value={value} onValueChange={onChange}><SelectTrigger aria-label={label}><SelectValue/><ChevronDown className="hidden"/></SelectTrigger><SelectContent>{options.map(([v,n])=><SelectItem key={v} value={v}>{n}</SelectItem>)}</SelectContent></Select></label>}
export function RoleCard({id,lang}:{id:string;lang:Lang}) {const i=Math.max(0,roles.findIndex(r=>r.id===id));const role=roles[i];if(!role)return null;return <div className={`role-full team-${role.team}`}><Portrait index={i}/><div><span className="eyebrow">{role.team==='mafia'?(lang==='ar'?'فريق المافيا':'MAFIA TEAM'):role.team==='town'?(lang==='ar'?'فريق المدينة':'TOWN TEAM'):(lang==='ar'?'مستقل':'NEUTRAL')}</span><h2>{lang==='ar'?role.ar:role.en}</h2><p>{role.desc[lang==='ar'?0:1]}</p></div></div>}
