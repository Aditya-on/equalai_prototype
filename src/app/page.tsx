 "use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft, BellOff, ChevronRight, CircleHelp, ClipboardList, Contact,
  FileText, HeartPulse, Home, Keyboard, MapPin, Mic, MoreHorizontal,
  Phone, Search, Settings, Shield, Sparkles, UserRound, Volume2, X,
  MessageCircle, Check, Plus, PhoneCall, Clock3, Share2, WandSparkles,
  Monitor, MonitorSmartphone, Maximize2
} from "lucide-react";

type Screen = "home" | "profile" | "report" | "choose-type" | "unknown-type" | "specific" | "contacts" | "contact-instruction" | "instructions" | "active";
type Instruction = { id:number; target:string; detail:string; enabled:boolean };
type ContactEntry = { name: string; phone: string; initials: string };

const contacts: ContactEntry[] = [
  {name:"Aarav Sharma", phone:"+91 98765 43210", initials:"AS"},
  {name:"Priya Mehta", phone:"+91 98220 12345", initials:"PM"},
  {name:"Rahul Verma", phone:"+91 97654 32109", initials:"RV"},
  {name:"Ananya Patel", phone:"+91 98980 45678", initials:"AP"},
  {name:"Kabir Singh", phone:"+91 98111 22334", initials:"KS"},
  {name:"Neha Kapoor", phone:"+91 99000 11223", initials:"NK"},
];

const initialInstructions: Instruction[] = [
  {id:1,target:"Unknown callers",detail:"Ask the caller what the call is about. If it is urgent, request their name and reason.",enabled:true},
  {id:2,target:"Aarav Sharma",detail:"Tell Aarav I’m in a meeting and ask him to message me the details.",enabled:true},
];

export default function HomePage() {
  const [screen,setScreen] = useState<Screen>("home");
  const [showDevicePopup, setShowDevicePopup] = useState(false);
  const [showFullscreenPopup, setShowFullscreenPopup] = useState(false);
  const [desktopMode, setDesktopMode] = useState(false);

  useEffect(() => {
    // Show the viewing-choice popup on every visit from a phone or tablet.
    const userAgent = navigator.userAgent;
    const isIPad =
      /iPad/.test(userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const isPhoneOrTablet =
      /Android|iPhone|iPad|iPod|Mobile|Tablet/i.test(userAgent) ||
      isIPad ||
      window.matchMedia("(max-width: 1024px) and (pointer: coarse)").matches;

    if (isPhoneOrTablet) {
      setShowDevicePopup(true);
    } else {
      setShowFullscreenPopup(true);
    }
  }, []);

  function chooseView(mode: "desktop" | "mobile") {
    setDesktopMode(mode === "desktop");
    setShowDevicePopup(false);
  }

  async function enterFullscreen() {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen?.();
      }
    } catch {
      // Some browsers block fullscreen unless the request comes from a supported user gesture.
    }
    setShowFullscreenPopup(false);
  }
  const [drawer,setDrawer] = useState(false);
  const [assistant,setAssistant] = useState(false);
  const [unknownMode,setUnknownMode] = useState<"all"|"specific">("all");
  const [number,setNumber] = useState("");
  const [instruction,setInstruction] = useState("");
  const [selectedContact,setSelectedContact] = useState<ContactEntry | null>(null);
  const [query,setQuery] = useState("");
  const [instructions,setInstructions] = useState(initialInstructions);
  const [toast,setToast] = useState("");
  const [reportFilter,setReportFilter] = useState("All calls");

  const filteredContacts = useMemo(()=>contacts.filter(c=>(c.name+c.phone).toLowerCase().includes(query.toLowerCase())),[query]);
  const activeCount = instructions.filter(i=>i.enabled).length;

  function notify(message:string) {
    setToast(message);
    window.setTimeout(()=>setToast(""),2400);
  }
  function go(next:Screen) { setScreen(next); setDrawer(false); }
  function saveInstruction(target:string) {
    if (!instruction.trim()) { notify("Add an instruction before saving."); return; }
    setInstructions(old=>[...old,{id:Date.now(),target,detail:instruction.trim(),enabled:true}]);
    setInstruction("");
    go("active");
    notify("Instruction added successfully");
  }

  const title:Record<Screen,string> = {
    home:"Chats",profile:"You",report:"Call reports","choose-type":"Set instruction",
    "unknown-type":"Unknown callers",specific:"Specific number",contacts:"Choose a contact",
    "contact-instruction":"Set instruction",instructions:"Your Instructions",active:"Active Instructions"
  };

  return (
    <main className={`portfolio-shell ${desktopMode ? "presentation-desktop" : ""}`}>
      <section className="case-copy">
        <span className="eyebrow">PRODUCT IMPROVEMENT · INTERACTIVE PROTOTYPE</span>
        <h1>Making Equal AI feel more <em>in control.</em></h1>
        <p>Explore the existing Equal AI mobile experience and a proposed call-instruction flow. The prototype keeps the original app journey while adding a new way to guide how the assistant handles calls.</p>
        <div className="case-meta"><span>01 / Mobile experience</span><span>New feature: Call instructions</span></div>
        <div className="hint"><span className="hint-dot" /> Tap the lime-green six-dot button in the app to open the assistant actions.</div>
      </section>

      <section className="device-stage" aria-label="Interactive Equal AI mobile app prototype">
        <div className="device">
          <div className="device-screen">
            <div className="status-bar">
              <span className="status-time">11:36</span>
              <span className="dynamic-island" aria-hidden="true" />
              <span className="status-icons">◉ 5G ▮ 21%</span>
            </div>
            <header className="app-header">
              {screen!=="home" && screen!=="profile" ? <button className="back-button" onClick={()=>go(screen==="report"?"home":screen==="active"?"instructions":screen==="instructions"?"profile":screen==="choose-type"?"home":screen==="unknown-type"?"choose-type":screen==="specific"||screen==="contacts"?"unknown-type":screen==="contact-instruction"?"contacts":"choose-type")}><ArrowLeft size={21}/></button> : null}
              <div className="brand-mark"><span className="six-dots"><i/><i/><i/><i/><i/><i/></span><span>equal ai</span></div>
              <button className="icon-button" aria-label="Notifications" onClick={()=>notify("You’re all caught up")}><BellOff size={18}/></button>
            </header>

            <div className="app-content" key={screen}>
              <AnimatePresence mode="wait">
                <motion.div key={screen} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-8}} transition={{duration:.2}} className="screen-content">
                  {screen==="home" && <HomeScreen assistant={assistant} setAssistant={setAssistant} onReport={()=>go("report")} onProfile={()=>go("profile")} />}
                  {screen==="profile" && <ProfileScreen onInstructions={()=>go("instructions")} onShowcase={notify} />}
                  {screen==="report" && <ReportScreen filter={reportFilter} setFilter={setReportFilter}/>}
                  {screen==="choose-type" && <ChooseType onUnknown={()=>go("unknown-type")} onContacts={()=>go("contacts")}/>}
                  {screen==="unknown-type" && <UnknownType onEvery={()=>{setUnknownMode("all");go("specific");}} onSpecific={()=>{setUnknownMode("specific");go("specific");}} />}
                  {screen==="specific" && <SpecificScreen mode={unknownMode} number={number} setNumber={setNumber} instruction={instruction} setInstruction={setInstruction} onSave={()=>saveInstruction(unknownMode==="all"?"All unknown callers":number.trim())} />}
                  {screen==="contacts" && <ContactsScreen query={query} setQuery={setQuery} contacts={filteredContacts} onSelect={(c)=>{setSelectedContact(c);go("contact-instruction");}} />}
                  {screen==="contact-instruction" && selectedContact && <ContactInstruction contact={selectedContact} instruction={instruction} setInstruction={setInstruction} onSave={()=>saveInstruction(selectedContact.name)} />}
                  {screen==="instructions" && <InstructionsScreen onActive={()=>go("active")} onShowcase={notify} count={activeCount}/>}
                  {screen==="active" && <ActiveScreen instructions={instructions} setInstructions={setInstructions} />}
                </motion.div>
              </AnimatePresence>
            </div>

            {(screen==="home" || screen==="profile") && <div className="bottom-nav-wrap">
              <nav className="bottom-nav">
                <button className={screen==="home"?"nav-active":""} onClick={()=>go("home")}><MessageCircle size={20}/><span>Chats</span></button>
                <button className={screen==="profile"?"nav-active":""} onClick={()=>go("profile")}><span className="you-avatar">👨🏽</span><span>You</span></button>
              </nav>
              <button className="assistant-fab" onClick={()=>setDrawer(true)} aria-label="Open Equal assistant menu"><span className="six-dots dark"><i/><i/><i/><i/><i/><i/></span></button>
            </div>}

            <AnimatePresence>
              {drawer && <><motion.button className="scrim" aria-label="Close menu" onClick={()=>setDrawer(false)} initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}/>
                <motion.div className="action-sheet" initial={{y:"100%"}} animate={{y:0}} exit={{y:"100%"}} transition={{type:"spring",damping:28,stiffness:260}}>
                  <div className="sheet-handle"/>
                  <div className="sheet-logo"><span className="six-dots dark"><i/><i/><i/><i/><i/><i/></span></div>
                  <h2>Good morning, <b>Aditya</b></h2><p>What can I help you with today?</p>
                  <div className="action-grid">
                    <button onClick={()=>{setDrawer(false);notify("Talk to Equal is a showcase interaction");}}><span><span className="six-dots"><i/><i/><i/><i/><i/><i/></span></span>Talk to Equal</button>
                    <button onClick={()=>go("choose-type")}><WandSparkles/>Set Instruction</button>
                    <button onClick={()=>{setDrawer(false);notify("Call request preview");}}><Phone/>Let AI Call</button>
                    <button onClick={()=>go("report")}><FileText/>Report</button>
                  </div>
                  <div className="voice-row"><button className="keyboard-button" onClick={()=>notify("Keyboard input preview")}><Keyboard/></button><button className="voice-button" onClick={()=>notify("Voice note preview")}><Mic/> Send Voice Note</button></div>
                </motion.div>
              </>}
            </AnimatePresence>
            <AnimatePresence>{toast && <motion.div className="toast" initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={{opacity:0,y:8}}>{toast}</motion.div>}</AnimatePresence>
            <div className="gesture-bar"/>
          </div>
        </div>
        <div className="device-caption"><span className="live-pulse"/> LIVE PROTOTYPE <span>·</span> Interactions enabled</div>
      </section>

      <AnimatePresence>
        {showDevicePopup && (
          <motion.div className="device-popup-overlay" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}>
            <motion.div className="device-popup" initial={{opacity:0,y:22,scale:.97}} animate={{opacity:1,y:0,scale:1}} exit={{opacity:0,y:12}} transition={{duration:.22}}>
              <button className="popup-close" aria-label="Close" onClick={()=>chooseView("mobile")}><X size={18}/></button>
              <div className="popup-icon"><MonitorSmartphone size={27}/></div>
              <h2>Better on a bigger screen!</h2>
              <p>You're viewing this case study on a smaller screen. For the best experience, we recommend switching to Desktop Mode.</p>
              <button className="popup-desktop-button" onClick={()=>chooseView("desktop")}><Monitor size={18}/> Switch to Desktop Mode</button>
              <button className="popup-mobile-button" onClick={()=>chooseView("mobile")}>Continue with Mobile View</button>
              <span className="popup-caption">You can change your viewing preference anytime.</span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Desktop-only fullscreen recommendation. Existing phone/tablet UI is unchanged. */}
      <AnimatePresence>
        {showFullscreenPopup && (
          <motion.div className="device-popup-overlay" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}>
            <motion.div className="device-popup" initial={{opacity:0,y:22,scale:.97}} animate={{opacity:1,y:0,scale:1}} exit={{opacity:0,y:12}} transition={{duration:.22}}>
              <button className="popup-close" aria-label="Close" onClick={() => setShowFullscreenPopup(false)}><X size={18}/></button>
              <div className="popup-icon"><Maximize2 size={27}/></div>
              <h2>Enjoy the full experience</h2>
              <p>For the best experience, view the Equal AI case study in full-screen mode. This gives the interactive phone more room on your screen.</p>
              <button className="popup-desktop-button" onClick={enterFullscreen}><Maximize2 size={18}/> Enter Full Screen</button>
              <button className="popup-mobile-button" onClick={() => setShowFullscreenPopup(false)}>Continue without full screen</button>
              <span className="popup-caption">Press Esc anytime to exit full screen.</span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}

function HomeScreen({assistant,setAssistant,onReport,onProfile}:{assistant:boolean;setAssistant:(v:boolean)=>void;onReport:()=>void;onProfile:()=>void}) {
  return <div className="home-screen">
    <button className={`assistant-status ${assistant?"is-on":""}`} onClick={()=>setAssistant(!assistant)}><span className="bot-icon">✦</span><span><b>AI Assistant is {assistant?"On":"Off"}</b><small>{assistant?"Your assistant is ready.":"Assistant is resting."}</small></span><span className="toggle"><i/></span></button>
    <div className="feature-card"><span className="feature-pill">⭐ &nbsp; NEW FEATURE</span><h3>Assistant Languages</h3><p>Checkout how your assistant speaks in 9 languages</p><button onClick={()=>{}}>★ Try Languages</button><div className="language-art">E&nbsp; ह&nbsp; த<br/>મ&nbsp; દ&nbsp; ಅ</div></div>
    <div className="dots-indicator"><i/><i/><i/></div>
    <div className="section-head"><b>CHATS</b><button onClick={onReport}>View reports</button></div>
    <button className="chat-row" onClick={onProfile}><div className="chat-avatar"><span className="six-dots dark"><i/><i/><i/><i/><i/><i/></span></div><span><b>Equal AI Assistant <span className="verified">✦</span></b><small>Learned how I work</small></span><time>28 Nov</time></button>
  </div>;
}

function ProfileScreen({onInstructions,onShowcase}:{onInstructions:()=>void;onShowcase:(s:string)=>void}) {
  const row=(Icon:any,name:string,sub:string,active=false,badge="")=><button className="setting-row" onClick={active?onInstructions:()=>onShowcase(`${name} is shown as part of the original app experience`)}><Icon size={22}/><span><b>{name} {badge&&<em>{badge}</em>}</b><small>{sub}</small></span><ChevronRight size={20}/></button>;
  return <div className="profile-screen">
    <div className="profile-person"><div className="avatar-person">👨🏽</div><div><h2>Aditya <span>✎</span></h2><p>6207101002</p></div></div>
    <h3 className="group-label">TELL EQUAL</h3>
    <button className="assistant-status profile-status"><span className="bot-icon">✦</span><span><b>AI Assistant is Off</b><small>Assistant is resting.</small></span><span className="toggle"><i/></span></button>
    <div className="settings-card">{row(ClipboardList,"Your Instructions","Tell Equal what to do",true,"NEW")}{row(HeartPulse,"Assistant Health Check","Check Real-Time Assistant Connectivity")}{row(BellOff,"Silent Mode","Mute unwanted calls automatically")}{row(Volume2,"Voice & Language","Choose how Equal speaks.")}</div>
    <h3 className="group-label">ABOUT YOU</h3><div className="settings-card">{row(MapPin,"Your Addresses","Add addresses your assistant should know",false,"NEW")}</div>
    <h3 className="group-label">SETTINGS & SUPPORT</h3><div className="settings-card">{row(MessageCircle,"WhatsApp Updates","Assistant and App Updates")}{row(Shield,"Account Data","Manage Your Account")}{row(CircleHelp,"Help Center","Your What, Why and How")}</div>
    <button className="invite-card" onClick={()=>onShowcase("Invite a Friend preview")}><span>🙏</span><b>Invite a Friend<small>Invite Friends To Join</small></b><Share2/></button>
    <p className="version">v2026.11.27<br/>(2026112785)</p>
  </div>;
}

function ChooseType({onUnknown,onContacts}:{onUnknown:()=>void;onContacts:()=>void}) {
  return <div className="flow-screen"><p className="intro">Choose who Equal should handle calls for.</p><button className="choice-card" onClick={onUnknown}><span className="choice-icon"><PhoneCall/></span><span><b>Unknown number</b><small>Set instructions for callers not in your contacts</small></span><ChevronRight/></button><button className="choice-card" onClick={onContacts}><span className="choice-icon"><Contact/></span><span><b>From contacts</b><small>Choose a saved contact and personalize the response</small></span><ChevronRight/></button><div className="note-card"><Sparkles size={18}/> Equal AI will speak on your behalf using the instruction you provide.</div></div>;
}

function UnknownType({onEvery,onSpecific}:{onEvery:()=>void;onSpecific:()=>void}) {
  return <div className="flow-screen"><p className="intro">Which unknown calls should this instruction apply to?</p><button className="choice-card" onClick={onEvery}><span className="choice-icon"><Phone/></span><span><b>Every unknown call</b><small>Use the same instruction for all numbers not in your contacts</small></span><ChevronRight/></button><button className="choice-card" onClick={onSpecific}><span className="choice-icon"><UserRound/></span><span><b>Specific number</b><small>Choose one phone number and set a custom instruction</small></span><ChevronRight/></button></div>;
}

function SpecificScreen({mode,number,setNumber,instruction,setInstruction,onSave}:{mode:"all"|"specific";number:string;setNumber:(v:string)=>void;instruction:string;setInstruction:(v:string)=>void;onSave:()=>void}) {
  return <div className="flow-screen form-screen"><p className="intro">{mode==="all"?"Create a response for every unknown caller.":"Add a number and tell Equal how to respond when they call."}</p>
    {mode==="specific"&&<label className="field-label">PHONE NUMBER<input value={number} onChange={e=>setNumber(e.target.value)} placeholder="+91 98765 43210" inputMode="tel"/></label>}
    <label className="field-label">WHAT SHOULD EQUAL SAY?<textarea value={instruction} onChange={e=>setInstruction(e.target.value)} placeholder="Example: Tell them I’m unavailable right now and ask them to leave a message..." rows={5}/></label>
    <div className="example-prompt"><Sparkles size={16}/><span><b>Need an idea?</b> “Please ask the caller their name, the reason for calling, and whether it is urgent.”</span></div>
    <button className="primary-button" onClick={onSave}>Save instruction <Check size={18}/></button>
  </div>;
}

function ContactsScreen({query,setQuery,contacts,onSelect}:{query:string;setQuery:(v:string)=>void;contacts:ContactEntry[];onSelect:(c:ContactEntry)=>void}) {
  return <div className="flow-screen contacts-screen"><p className="intro">Select a contact to create a personal call instruction.</p><div className="search-field"><Search size={19}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search name or phone number"/></div><div className="contact-list">{contacts.map(c=><button className="contact-row" key={c.phone} onClick={()=>onSelect(c)}><span className="contact-avatar">{c.initials}</span><span><b>{c.name}</b><small>{c.phone}</small></span><ChevronRight/></button>)}{contacts.length===0&&<p className="empty-state">No contacts found. Try another search.</p>}</div></div>;
}

function ContactInstruction({contact,instruction,setInstruction,onSave}:{contact:ContactEntry;instruction:string;setInstruction:(v:string)=>void;onSave:()=>void}) {
  return <div className="flow-screen form-screen"><div className="selected-contact"><span className="contact-avatar">{contact.initials}</span><span><b>{contact.name}</b><small>{contact.phone}</small></span></div><p className="intro">What should Equal tell {contact.name.split(" ")[0]} when they call?</p><label className="field-label">YOUR INSTRUCTION<textarea value={instruction} onChange={e=>setInstruction(e.target.value)} placeholder={`Example: Tell ${contact.name.split(" ")[0]} I’ll call back after 6 PM.`} rows={5}/></label><div className="example-prompt"><Sparkles size={16}/><span>Equal will communicate your message naturally and share the caller’s response in your call report.</span></div><button className="primary-button" onClick={onSave}>Save instruction <Check size={18}/></button></div>;
}

function InstructionsScreen({onActive,onShowcase,count}:{onActive:()=>void;onShowcase:(s:string)=>void;count:number}) {
  const row=(name:string,sub:string,active:boolean,tag="")=><button className="instruction-menu-row" onClick={active?onActive:()=>onShowcase(`${name} is a showcase item in this prototype`)}><span className="mini-icon"><ClipboardList size={20}/></span><span><b>{name} {tag&&<em>{tag}</em>}</b><small>{sub}</small></span><ChevronRight/></button>;
  return <div className="flow-screen"><p className="intro">Manage the instructions you’ve given Equal AI.</p><div className="instruction-menu-card">{row("Active Instructions",`${count} instructions currently active`,true)}{row("Past Instructions","View instructions you used before",false)}{row("Suggested Instructions","Ideas to help you get started",false)}</div><div className="note-card"><Sparkles size={18}/> Your instructions help Equal understand how you want calls handled.</div></div>;
}

function ActiveScreen({instructions,setInstructions}:{instructions:Instruction[];setInstructions:(v:Instruction[]|((old:Instruction[])=>Instruction[]))=>void}) {
  return <div className="flow-screen active-screen"><div className="active-summary"><span><b>{instructions.filter(i=>i.enabled).length} active</b><small>Instructions used by Equal AI</small></span><span className="summary-check"><Check/></span></div>
    {instructions.length===0?<div className="empty-state">No active instructions yet. Add one from the assistant menu.</div>:instructions.map(item=><article className="active-instruction" key={item.id}><div className="instruction-top"><b>{item.target}</b><label className="switch"><input type="checkbox" checked={item.enabled} onChange={e=>setInstructions(old=>old.map(i=>i.id===item.id?{...i,enabled:e.target.checked}:i))}/><span/></label></div><p>{item.detail}</p><small><Check size={13}/> {item.enabled?"Equal will use this instruction":"Instruction paused"}</small></article>)}
    <div className="report-explainer"><FileText size={18}/><span><b>What happens after a call?</b><small>Equal’s call report summarizes what the caller said and what your assistant told them using your instruction.</small></span></div>
  </div>;
}

function ReportScreen({filter,setFilter}:{filter:string;setFilter:(v:string)=>void}) {
  const calls=[
    {name:"Unknown caller · +91 98765 43210",time:"Today, 10:42 AM",status:"Instruction followed",caller:"Caller asked about the apartment listing and requested a callback this evening.",equal:"I let them know you were unavailable, asked for their name and reason for calling, and confirmed that they would like a callback after 6 PM."},
    {name:"Aarav Sharma · +91 98765 43210",time:"Yesterday, 4:18 PM",status:"Instruction followed",caller:"Aarav called to share an update about the project meeting.",equal:"I told Aarav you were in a meeting and asked him to message you the details. He said he would send them on WhatsApp."},
    {name:"Unknown caller · +91 98123 45678",time:"28 Nov, 12:05 PM",status:"Message captured",caller:"Caller wanted to confirm your availability for a delivery.",equal:"I asked who was calling and why. They shared that a parcel delivery was expected and asked you to call back."}
  ];
  return <div className="flow-screen report-screen"><div className="report-heading"><p className="intro">A clear summary of calls handled by Equal AI, including what the caller said and what Equal told them.</p><div className="report-stats"><div><b>12</b><small>Calls handled</small></div><div><b>9</b><small>Instructions followed</small></div><div><b>3</b><small>Need your review</small></div></div></div>
    <div className="filter-pills">{["All calls","Today","Missed"].map(f=><button className={filter===f?"selected":""} key={f} onClick={()=>setFilter(f)}>{f}</button>)}</div>
    {calls.filter((c,i)=>filter==="All calls"||(filter==="Today"?i===0:i===2)).map((c,i)=><article className="call-report" key={c.name+c.time}><div className="call-report-top"><span className="call-avatar"><Phone size={17}/></span><span className="call-name"><b>{c.name}</b><small><Clock3 size={12}/> {c.time}</small></span></div><span className="status-label"><Check size={13}/>{c.status}</span><div className="report-quote"><b>What the caller said</b><p>{c.caller}</p></div><div className="report-quote equal-quote"><b>What Equal told them</b><p>{c.equal}</p></div></article>)}
    <p className="demo-disclaimer">Example call summaries · Demonstration data only</p>
  </div>;
}
