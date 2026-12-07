import { collection, doc, onSnapshot, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../firebase';
export const watchFeedback = (id, next, error) => onSnapshot(doc(db,'feedback',id), s => next(s.exists()?s.data():null), error);
export const watchAllFeedback = (next,error) => onSnapshot(collection(db,'feedback'), s => next(s.docs.map(d=>({...d.data(),id:d.id})).sort((a,b)=>(b.createdAt?.seconds||0)-(a.createdAt?.seconds||0))),error);
export async function submitFeedback(id,{rating,comment,recommend,image}) {
  if (!auth.currentUser) throw new Error('Please sign in.');
  await setDoc(doc(db,'feedback',id),{customerId:auth.currentUser.uid,rating,comment:comment.trim(),recommend,image,createdAt:serverTimestamp()});
}
export const replyFeedback = (id,reply) => updateDoc(doc(db,'feedback',id),{reply:reply.trim(),repliedAt:serverTimestamp()});
export async function compressPhoto(file) {
  if (!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>10*1024*1024) throw new Error('Choose a JPG, PNG or WebP image under 10 MB.');
  const url=URL.createObjectURL(file);
  try {
    const img=new Image(); img.src=url; await img.decode();
    const canvas=document.createElement('canvas');
    for(const max of [1200,900,640,400]) {
      const scale=Math.min(1,max/Math.max(img.width,img.height));
      canvas.width=Math.max(1,Math.round(img.width*scale)); canvas.height=Math.max(1,Math.round(img.height*scale));
      const ctx=canvas.getContext('2d'); ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
      for(const quality of [.85,.65,.45]) {const data=canvas.toDataURL('image/jpeg',quality);if(data.length<=280000 && data.startsWith('data:image/jpeg;base64,'))return data;}
    }
    throw new Error('Image could not be compressed.');
  } finally {URL.revokeObjectURL(url);}
}
