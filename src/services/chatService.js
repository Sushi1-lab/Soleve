import { collection, doc, onSnapshot, query, orderBy, limit, runTransaction, serverTimestamp, updateDoc } from 'firebase/firestore';
import { db, auth } from '../firebase';
const ref = uid => doc(db,'conversations',uid);
export const watchConversation = (uid, cb, err) => onSnapshot(ref(uid), s=>cb(s.exists()?s.data():null),err);
export const watchInbox = (cb,err) => onSnapshot(query(collection(db,'conversations'),orderBy('lastMessageAt','desc')),s=>cb(s.docs.map(d=>({...d.data(),id:d.id}))),err);
export const watchMessages = (uid,cb,err) => onSnapshot(query(collection(ref(uid),'messages'),orderBy('createdAt','desc'),limit(100)),s=>cb(s.docs.map(d=>({...d.data(),id:d.id})).reverse()),err);
export async function sendMessage(uid,role,text,name='Customer', image='') {
 const user=auth.currentUser; text=text.trim() || (image ? '📎 Screenshot' : ''); if(image && (image.length>280000 || !/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(image))) throw new Error('Invalid screenshot.'); if(!user || !text || text.length>2000) throw new Error('Enter a message of 1–2000 characters.');
 const parent=ref(uid), message=doc(collection(parent,'messages'));
 await runTransaction(db,async tx=>{
  const snap=await tx.get(parent);
  if(!snap.exists() && role!=='customer') throw new Error('Conversation not found.');
  const data={lastMessage:text,lastMessageAt:serverTimestamp(),lastSender:role,lastMessageId:message.id,status:'open',[role==='customer'?'unreadByAdmin':'unreadByCustomer']:true};
  if(snap.exists()) tx.update(parent,data); else tx.set(parent,{...data,customerName:String(name||'Customer').slice(0,100),unreadByCustomer:false});
  tx.set(message,{senderId:user.uid,senderRole:role,text,...(image ? {image} : {}),createdAt:serverTimestamp()});
 });
}
export async function markRead(uid,role,lastMessageId){
 await runTransaction(db,async tx=>{const r=ref(uid),s=await tx.get(r); if(s.exists()&&s.data().lastMessageId===lastMessageId&&s.data()[role==='admin'?'unreadByAdmin':'unreadByCustomer']) tx.update(r,{[role==='admin'?'unreadByAdmin':'unreadByCustomer']:false});});
}
export const resolveConversation=(uid,status)=>updateDoc(ref(uid),{status});
