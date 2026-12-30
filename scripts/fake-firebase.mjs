// A small stand-in for Google's SDK, for the browser checks. The page is given window.__cloud(what, key, value), which holds the one shared "cloud".
export const sdk={
 app:`export const getApps=()=>[],initializeApp=()=>({name:'ecu-cloud'})`,
 auth:`const a={currentUser:null,authStateReady:async()=>{}},told=[],set=on=>{a.currentUser=on?{uid:'A',email:'reader@example.com',providerData:[{providerId:'google.com'}]}:null;on?localStorage.setItem('test-signed-in','1'):localStorage.removeItem('test-signed-in');told.forEach(f=>f(a.currentUser))};
if(localStorage.getItem('test-signed-in'))set(true);
export const getAuth=()=>a,onAuthStateChanged=(_,f)=>told.push(f),signInWithPopup=async()=>set(true),signOut=async()=>set(false);export const reauthenticateWithPopup=async()=>({token:'drive-token'});export class GoogleAuthProvider{addScope(s){this.scope=s} static credentialFromResult(r){return {accessToken:r.token}}}`,
 firestore:`const read=async k=>{const v=await window.__cloud('get',k);if(v==='silent')return new Promise(()=>{});return {exists:()=>v!==null,data:()=>v===null?undefined:v}};
export const getFirestore=()=>({}),doc=(_,...a)=>a.slice(2).join('/'),getDocFromServer=read,serverTimestamp=()=>1,disableNetwork=async()=>{},enableNetwork=()=>window.__cloud('open'),setDoc=(k,v)=>window.__cloud('set',k,v),deleteDoc=k=>window.__cloud('delete',k);
export const runTransaction=async(_,fn)=>{const w=[];await fn({get:read,set:(k,v)=>w.push(['set',k,v]),delete:k=>w.push(['delete',k])});for(const x of w)await window.__cloud(...x)}`};
