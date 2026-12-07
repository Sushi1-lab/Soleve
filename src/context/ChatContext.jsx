import {createContext,useContext,useEffect,useState,useRef} from 'react';
import {useAuth} from './AuthContext';
import {watchInbox,cleanupExpired,expiryTime} from '../services/chatService';
const ChatContext=createContext(null);
function chime(a){if(a?.state!=='running')return;for(const [f,delay,duration,volume] of [[783.99,0,.35,.09],[1046.5,.13,.45,.065]]){const o=a.createOscillator(),g=a.createGain(),t=a.currentTime+delay;o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(volume,t+.025);g.gain.exponentialRampToValueAtTime(.0001,t+duration);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+duration);o.onended=()=>{o.disconnect();g.disconnect();};}}

export function ChatProvider({children}){
 const {isAdmin,user}=useAuth(); const [inbox,setInbox]=useState([]),[error,setError]=useState(''),[loading,setLoading]=useState(true); const previous=useRef(null),audio=useRef(null);
 const cleaning=useRef(false);
 useEffect(()=>{
  if(!isAdmin||!user)return;
  let stopped=false;
  async function sweep(){if(stopped||cleaning.current)return;cleaning.current=true;try{for(const row of inbox){if(stopped)break;const end=expiryTime(row);if(row.status==='deleting'||(end&&end<=Date.now())){try{await cleanupExpired(row.id);}catch(e){console.error('Chat cleanup:',e);}}}}finally{cleaning.current=false;}}
  sweep();const timer=setInterval(sweep,60000);return()=>{stopped=true;clearInterval(timer);};
 },[isAdmin,user?.uid,inbox]);
 function enableSound(){const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;audio.current ||= new Audio();audio.current.resume().then(()=>chime(audio.current)).catch(()=>{});}
 useEffect(()=>{if(!isAdmin||!user){setInbox([]);setLoading(false);previous.current=null;return;}setLoading(true);setError('');return watchInbox(rows=>{const next=new Map(rows.map(r=>[r.id,r.lastMessageId]));if(previous.current&&rows.some(r=>r.unreadByAdmin&&r.lastSender==='customer'&&previous.current.get(r.id)!==r.lastMessageId)){try{const a=audio.current;if(a?.state==='running'){chime(a);}}catch{}}previous.current=next;setInbox(rows);setLoading(false);},e=>{setError(e.message);setLoading(false);});},[isAdmin,user?.uid]);
 return <ChatContext.Provider value={{inbox,error,loading,unread:inbox.filter(r=>r.unreadByAdmin).length,enableSound}}>{children}</ChatContext.Provider>;
}
export const useChat=()=>useContext(ChatContext);
