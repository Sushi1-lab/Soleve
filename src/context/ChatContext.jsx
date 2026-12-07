import {createContext,useContext,useEffect,useState,useRef} from 'react';
import {useAuth} from './AuthContext';
import {watchInbox} from '../services/chatService';
const ChatContext=createContext(null);
export function ChatProvider({children}){
 const {isAdmin,user}=useAuth(); const [inbox,setInbox]=useState([]),[error,setError]=useState(''),[loading,setLoading]=useState(true); const previous=useRef(null),audio=useRef(null);
 function enableSound(){const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;audio.current ||= new Audio();audio.current.resume().catch(()=>{});}
 useEffect(()=>{if(!isAdmin||!user){setInbox([]);setLoading(false);previous.current=null;return;}setLoading(true);setError('');return watchInbox(rows=>{const next=new Map(rows.map(r=>[r.id,r.lastMessageId]));if(previous.current&&rows.some(r=>r.unreadByAdmin&&r.lastSender==='customer'&&previous.current.get(r.id)!==r.lastMessageId)){try{const a=audio.current;if(a?.state==='running'){const o=a.createOscillator(),g=a.createGain();o.connect(g);g.connect(a.destination);o.frequency.value=660;g.gain.value=.08;o.start();o.stop(a.currentTime+.15);}}catch{}}previous.current=next;setInbox(rows);setLoading(false);},e=>{setError(e.message);setLoading(false);});},[isAdmin,user?.uid]);
 return <ChatContext.Provider value={{inbox,error,loading,unread:inbox.filter(r=>r.unreadByAdmin).length,enableSound}}>{children}</ChatContext.Provider>;
}
export const useChat=()=>useContext(ChatContext);
