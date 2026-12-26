// Load independently so an unavailable cloud module never prevents local play.
if(window.top===window && localStorage.getItem('ecu-auto-v1')){
 import('./live-sync.js?v=3').then(m=>m.start()).catch(e=>console.warn('ECU sync unavailable',e))
}
