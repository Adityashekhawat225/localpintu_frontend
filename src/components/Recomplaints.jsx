import { useCallback, useEffect, useState } from 'react';
import { API_BASE } from '../services/apiConfig';
import './Recomplaints.css';
async function request(path, body) {
 const token=JSON.parse(localStorage.getItem('localpintu-auth')||'{}').token;
 const response=await fetch(`${API_BASE}/recomplaints${path}`,{method:body?'POST':'GET',headers:{Authorization:`Bearer ${token}`,...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(20000)});
 const data=await response.json();if(!response.ok)throw new Error(data.message||'Unable to load recomplaints');return data;
}
export default function Recomplaints({bookings,onCreated}) {
 const [tickets,setTickets]=useState([]),[selected,setSelected]=useState(''),[reason,setReason]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState('');
 const load=useCallback(async()=>{try{setTickets((await request('/my')).tickets);setError('');}catch(e){setError(e.message);}},[]);
 useEffect(()=>{load();const timer=setInterval(load,30000);return()=>clearInterval(timer);},[load]);
 const completed=bookings.filter(b=>b.status==='Completed');
 if(!completed.length&&!tickets.length&&!error)return null;
 const submit=async e=>{e.preventDefault();setBusy(true);setError('');try{await request(`/booking/${selected}`,{reason});setSelected('');setReason('');setNotice('Recomplaint sent to your original technician.');await load();onCreated?.();}catch(e){setError(e.message);}finally{setBusy(false);}};
 return <section className="customer-recomplaints"><h2>Recomplaints & service support</h2><p>Same issue after a completed service? Raise a recomplaint within the service support period.</p>{error&&<p role="alert">{error} <button onClick={load}>Retry</button></p>}{notice&&<p role="status">{notice}</p>}
 {completed.map(b=>{const open=tickets.find(t=>String(t.bookingId?._id||t.bookingId)===b._id&&t.open);return <article key={b._id}><strong>{b.bookingNumber} · {b.childServiceId?.title||b.applianceServiceId?.title}</strong><p>{open?`Recomplaint ${open.status}`:b.recomplaint?.eligible?`Available until ${new Date(b.recomplaint.deadline).toLocaleString('en-IN')}`:b.recomplaint?.message||'Contact support for assistance'}</p>{!open&&b.recomplaint?.eligible&&<button onClick={()=>{setSelected(b._id);setReason('');}}>Raise recomplaint</button>}{selected===b._id&&<form onSubmit={submit}><label>Describe the same issue<textarea required minLength={10} maxLength={2000} value={reason} onChange={e=>setReason(e.target.value)} /></label><button disabled={busy}>{busy?'Sending...':'Submit recomplaint'}</button><button type="button" disabled={busy} onClick={()=>setSelected('')}>Cancel</button></form>}</article>;})}
 {tickets.map(t=><article key={t._id}><strong>{t.bookingId?.bookingNumber} · {t.status}</strong><p>{t.reason}</p><p>Original technician: {t.originalTechnicianId?.fullName||'Unavailable'} · Assigned to: {t.technicianId?.fullName||'Support team'}</p><details><summary>Track recomplaint</summary>{t.history.map((h,i)=><p key={i}>{new Date(h.at).toLocaleString('en-IN')} · {h.status}: {h.note}</p>)}</details></article>)}
 </section>;
}

