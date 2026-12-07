import {useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import {MessageCircle,X} from 'lucide-react';
import {useAuth} from '../context/AuthContext';
import {useMaintenance} from '../context/MaintenanceContext';
import {watchConversation} from '../services/chatService';
import ChatThread from './ChatThread';
export default function LiveChat(){const {user,profile,isAdmin,loading}=useAuth();const {maintenance,loading:maintenanceLoading,error:maintenanceError}=useMaintenance();const [open,setOpen]=useState(false),[conversation,setConversation]=useState(null),[error,setError]=useState('');
 useEffect(()=>{setConversation(null);setError('');if(!user||isAdmin||maintenance.enabled||maintenanceError)return;return watchConversation(user.uid,setConversation,e=>setError(e.message));},[user?.uid,isAdmin,maintenance.enabled,maintenanceError]);
 if(isAdmin||loading||maintenanceLoading||maintenance.enabled||maintenanceError)return null;
 return <div className="fixed bottom-5 right-4 sm:right-6 z-40 flex flex-col items-end gap-3">{open&&<section aria-label="SOLEVE support" className="w-[calc(100vw-2rem)] max-w-[370px] h-[min(510px,70dvh)] bg-white rounded-3xl shadow-2xl border border-stone-200 flex flex-col overflow-hidden"><header className="bg-onyx text-white p-4 flex items-center gap-3"><img src="/logo/soleve-icon-logo.png" alt="" className="w-9 h-9 object-contain invert"/><div className="flex-1"><h2 className="font-semibold">SOLEVE Support</h2><p className="text-xs text-white/70">We'll reply as soon as possible.</p></div><button aria-label="Close chat" onClick={()=>setOpen(false)}><X/></button></header>{error&&<p className="p-3 text-red-700 text-xs">{error}</p>}{user?<ChatThread key={user.uid} uid={user.uid} role="customer" name={profile?.fullName||user.displayName||'Customer'} conversation={conversation}/>:<div className="p-6 text-sm">Sign in to start a private conversation with us.<Link to="/login" onClick={()=>setOpen(false)} className="block mt-4 bg-onyx text-white rounded-xl p-3 text-center">Sign in</Link></div>}</section>}<button aria-label={open?'Close support':'Open support'} onClick={()=>setOpen(v=>!v)} className="relative bg-onyx text-white rounded-full p-4 shadow-lg">{open?<X/>:<MessageCircle/>}{!open&&conversation?.unreadByCustomer&&<span className="absolute top-0 right-0 w-3 h-3 bg-red-500 rounded-full"/>}</button></div>;
}
