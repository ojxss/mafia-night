import { createFileRoute } from '@tanstack/react-router';
import MafiaApp from '@/components/mafia/app';
export const Route=createFileRoute('/')({head:()=>({meta:[{title:'MAFIA NIGHT — ليلة المافيا'},{name:'description',content:'اكتشف الخائن قبل فوات الأوان. لعبة المافيا الجماعية بالعربية والإنجليزية.'},{property:'og:title',content:'MAFIA NIGHT — ليلة المافيا'},{property:'og:description',content:'اجمع أصدقاءك. لكل شخص سر، ولكل ليلة حكاية.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),component:MafiaApp});
