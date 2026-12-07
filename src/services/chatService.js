import { collection, doc, onSnapshot, query, orderBy, limit, runTransaction, serverTimestamp, updateDoc, getDocsFromServer, writeBatch, deleteDoc } from 'firebase/firestore';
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
  if(snap.exists() && snap.data().status==='deleting') throw new Error('Conversation is being cleared. Please try again shortly.');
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

export const expiryTime = row => row?.lastSender === 'admin' && row.lastMessageAt?.toMillis ? row.lastMessageAt.toMillis()+48*60*60*1000 : null;
export function expiryLabel(row, now=Date.now()) {
 if(row?.status==='deleting') return 'Clearing expired conversation…';
 const end=expiryTime(row); if(!end) return 'Awaiting support';
 const minutes=Math.max(0,Math.ceil((end-now)/60000));
 return minutes ? `Expires in ${Math.floor(minutes/60)}h ${minutes%60}m` : 'Expired — awaiting cleanup';
}
export async function cleanupExpired(uid) {
 const parent=ref(uid);
 const locked=await runTransaction(db,async tx=>{
  const snap=await tx.get(parent); if(!snap.exists()) return false;
  const row=snap.data(); if(row.status==='deleting') return true;
  const end=expiryTime(row); if(!end || end>Date.now()) return false;
  tx.update(parent,{status:'deleting'}); return true;
 });
 if(!locked) return;
 while(true){
  const page=await getDocsFromServer(query(collection(parent,'messages'),limit(100)));
  if(page.empty) break;
  const batch=writeBatch(db); page.docs.forEach(d=>batch.delete(d.ref)); await batch.commit();
 }
 await runTransaction(db,async tx=>{const snap=await tx.get(parent);if(snap.exists()&&snap.data().status==='deleting')tx.delete(parent);});
}
