const $=id=>document.getElementById(id);let currentPassword="";
function toast(message){const el=$("toast");el.textContent=message;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2200)}
function configureSessionActions(isAdmin){const actions=$("session-actions"),adminLink=$("admin-link"),logout=$("logout-link");adminLink.classList.toggle("hidden",isAdmin);logout.classList.toggle("hidden",!isAdmin);actions.classList.remove("hidden")}
async function copyText(text){
  if(!text)throw Error("Kein Passwort vorhanden");
  if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(text);return}
  const field=document.createElement("textarea");
  field.value=text;field.setAttribute("readonly","");
  field.style.position="fixed";field.style.left="-9999px";field.style.top="0";field.style.opacity="0";
  document.body.appendChild(field);field.focus();field.select();field.setSelectionRange(0,field.value.length);
  let copied=false;try{copied=document.execCommand("copy")}finally{field.remove()}
  if(!copied)throw Error("Kopieren fehlgeschlagen");
}
$("logout-link").addEventListener("click",async()=>{const button=$("logout-link");button.disabled=true;try{const r=await fetch("/api/logout",{method:"POST",cache:"no-store"});if(!r.ok)throw Error();window.location.assign("/")}catch{toast("Abmelden fehlgeschlagen. Bitte versuche es erneut.");button.disabled=false}});
function renderAdminNetworks(networks){
  const section=$("admin-networks"),list=$("admin-network-list");section.classList.remove("hidden");
  const others=networks.filter(network=>!network.guest);
  if(!others.length){const empty=document.createElement("p");empty.className="admin-networks-empty";empty.textContent="Keine weiteren WLANs hinterlegt.";list.append(empty);return}
  for(const network of others){
    const card=document.createElement("article");card.className="admin-network-card";
    const heading=document.createElement("h3");heading.textContent=network.name||"WLAN";card.append(heading);
    const ssidLabel=document.createElement("div");ssidLabel.className="field-label";ssidLabel.textContent="NETZWERKNAME";card.append(ssidLabel);
    const ssid=document.createElement("div");ssid.className="admin-network-value";ssid.textContent=network.ssid;card.append(ssid);
    const passwordLabel=document.createElement("div");passwordLabel.className="field-label admin-password-label";passwordLabel.textContent="PASSWORT";card.append(passwordLabel);
    const row=document.createElement("div");row.className="admin-network-password";
    const password=document.createElement("span");password.textContent=network.password||"Kein Passwort (offenes WLAN)";row.append(password);
    if(network.password){const button=document.createElement("button");button.type="button";button.className="icon-btn";button.setAttribute("aria-label","Passwort kopieren");button.title="Passwort kopieren";button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/></svg>';button.addEventListener("click",async()=>{try{await copyText(network.password);toast("Passwort kopiert")}catch{toast("Kopieren nicht möglich – bitte Passwort markieren und kopieren")}});row.append(button)}
    card.append(row);list.append(card);
  }
}
async function init(){try{
  const r=await fetch("/api/public",{cache:"no-store"}),d=await r.json();
  configureSessionActions(d.admin===true);
  if(d.admin){const admin=await fetch("/api/admin",{cache:"no-store"});if(admin.ok)renderAdminNetworks((await admin.json()).networks||[])}
  if(!d.enabled){$("qr").remove();$("ssid").textContent="Derzeit nicht verfügbar";$("guest-favorite").classList.add("hidden");$("password").textContent="";$("download").disabled=true;$("copy").disabled=true;return}
  currentPassword=d.password||"";$("ssid").textContent=d.ssid;$("password").textContent=d.password;
  const q=await fetch("/api/qr",{cache:"no-store"});if(!q.ok)throw Error();$("qr").src=(await q.json()).dataUrl;
}catch(e){document.querySelector(".public-wrap").innerHTML='<div class="error">Das Gäste-WLAN ist momentan nicht verfügbar. Bitte versuche es später erneut.</div>'}}
$("copy").addEventListener("click",async()=>{try{await copyText(currentPassword);toast("Passwort kopiert")}catch{toast("Kopieren nicht möglich – bitte Passwort markieren und kopieren")}});
$("download").addEventListener("click",()=>{const a=document.createElement("a");a.href="/api/qr.png";a.download="guest-wifi-qr.png";a.click()});
init();
