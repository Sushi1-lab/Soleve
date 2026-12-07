import {useEffect,useState,useRef} from 'react';
import {Send,Paperclip,X} from 'lucide-react';
import {watchMessages,sendMessage,markRead} from '../services/chatService';
async function compressScreenshot(file) {
 if (!['image/png','image/jpeg','image/webp'].includes(file.type) || file.size > 10*1024*1024) throw new Error('Choose a PNG, JPEG or WebP image under 10 MB.');
 const bitmap=await createImageBitmap(file);
 try {
  const canvas=document.createElement('canvas');
  const ctx=canvas.getContext('2d');
  for (const max of [1600,1200,900,650,450]) {
   const scale=Math.min(1,max/Math.max(bitmap.width,bitmap.height));
   canvas.width=Math.max(1,Math.round(bitmap.width*scale)); canvas.height=Math.max(1,Math.round(bitmap.height*scale));
   ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
   for(const quality of [.85,.7,.5]) {const data=canvas.toDataURL('image/jpeg',quality);if(data.length<=280000)return data;}
  }
  throw new Error('Screenshot is too large. Try cropping it.');
 } finally {bitmap.close();}
}
export default function ChatThread({uid,role,name,conversation}){
 const [messages,setMessages]=useState([]),[text,setText]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false),[loading,setLoading]=useState(true);const bottom=useRef(null);
 const picker=useRef(null);const [image,setImage]=useState(''),[processing,setProcessing]=useState(false),[zoom,setZoom]=useState('');
 async function attach(e){const file=e.target.files?.[0];e.target.value='';if(!file)return;setProcessing(true);setError('');try{setImage(await compressScreenshot(file));}catch(e){setError(e.message);}finally{setProcessing(false);}}

 useEffect(()=>{setLoading(true);return watchMessages(uid,m=>{setMessages(m);setLoading(false);},e=>{setError(e.message);setLoading(false);});},[uid]);
 useEffect(()=>{bottom.current?.scrollIntoView({block:'nearest'});const last=messages.at(-1);if(last&&last.id===conversation?.lastMessageId)markRead(uid,role,last.id).catch(e=>setError(e.message));},[messages,conversation?.lastMessageId,uid,role]);
 async function submit(e){e.preventDefault();if(busy||processing||(!text.trim()&&!image))return;setBusy(true);setError('');try{await sendMessage(uid,role,text,name,image);setText('');setImage('');}catch(e){setError(e.message);}finally{setBusy(false);}}
 const quick=role==='admin'?['Hi! How can we help?','Thank you for reaching out!','Let me check your order.']:['What sizes are available?','How can I track my order?','What payment methods do you accept?'];
 return <div className="flex flex-col min-h-0 flex-1"><div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-[180px]" role="log">{loading?<p className="text-xs text-stone-500">Loading messages…</p>:null}{role==='customer'&&<div className="bg-stone-100 rounded-2xl p-3 text-sm">Welcome to SOLEVE! How can we help you today?</div>}{messages.map(m=><div key={m.id} className={`flex ${m.senderRole===role?'justify-end':'justify-start'}`}><div className={`max-w-[85%] rounded-2xl px-4 py-2 text-sm whitespace-pre-wrap break-words ${m.senderRole===role?'bg-onyx text-white':'bg-stone-100 text-onyx'}`}>{m.text}{m.image&&<button type="button" className="block mt-2" onClick={()=>setZoom(m.image)} aria-label="Enlarge screenshot"><img src={m.image} alt="Attached screenshot" className="max-h-52 max-w-full rounded-lg object-contain" loading="lazy"/></button>}<div className="text-[10px] opacity-60 mt-1">{m.createdAt?.toDate?.().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})||'Sending…'}</div></div></div>)}<div ref={bottom}/></div><div className="flex gap-2 overflow-x-auto px-3 py-2">{quick.map(q=><button key={q} onClick={()=>setText(q)} className="shrink-0 border border-stone-200 rounded-full px-3 py-1 text-xs">{q}</button>)}</div>{error&&<p role="alert" className="text-red-700 text-xs px-3">{error}</p>}{zoom&&<div role="dialog" aria-label="Screenshot preview" className="fixed inset-0 z-[9999] bg-black/85 flex items-center justify-center p-5" onClick={()=>setZoom('')}><button type="button" aria-label="Close preview" className="absolute top-5 right-5 text-white" onClick={()=>setZoom('')}><X/></button><img src={zoom} alt="Full screenshot" className="max-w-full max-h-[85vh] object-contain" onClick={e=>e.stopPropagation()}/></div>}{image&&<div className="px-3 py-2 flex items-center gap-3"><img src={image} alt="Attachment preview" className="w-16 h-16 object-contain rounded border"/><span className="text-xs flex-1">Screenshot ready. Hide passwords, OTPs and sensitive details before sending.</span><button type="button" disabled={busy} aria-label="Remove attachment" onClick={()=>setImage('')}><X size={18}/></button></div>}<form onSubmit={submit} className="flex gap-2 p-3 border-t"><input ref={picker} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={attach}/><button type="button" aria-label="Attach screenshot" title="Attach screenshot" disabled={busy||processing} onClick={()=>picker.current?.click()} className="border rounded-xl px-2 disabled:opacity-40"><Paperclip size={19}/></button>{processing&&<span className="text-xs self-center">Preparing…</span>}<input aria-label="Message" value={text} maxLength={2000} onChange={e=>setText(e.target.value)} placeholder="Write a message…" className="min-w-0 flex-1 rounded-xl border px-3 py-2 text-sm"/><button aria-label="Send message" disabled={busy||processing||(!text.trim()&&!image)} className="bg-onyx text-white rounded-xl p-3 disabled:opacity-40"><Send size={18}/></button></form></div>;
}
