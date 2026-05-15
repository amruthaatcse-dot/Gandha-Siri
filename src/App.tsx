import { useState, useEffect, useMemo, type FormEvent } from 'react';
import { 
  Plus, 
  Map as MapIcon, 
  Shield, 
  LineChart, 
  MessageSquare, 
  AlertTriangle,
  TreeDeciduous,
  FileText,
  Search,
  Bell,
  Trash2,
  Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { SandalwoodTree, SecurityAlert } from './types';
import { AIChatbot } from './components/AIChatbot';
import { MapView } from './components/MapView';
import { cn } from './lib/utils';
import * as api from './services/api';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const GROWTH_TEMPLATE = [
  { month: 'Jan', girth: 38, height: 7.2 },
  { month: 'Feb', girth: 39, height: 7.4 },
  { month: 'Mar', girth: 41, height: 7.8 },
  { month: 'Apr', girth: 43, height: 8.2 },
  { month: 'May', girth: 45, height: 8.5 },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'trees' | 'map' | 'alerts' | 'ai' | 'legal'>('dashboard');
  const [trees, setTrees] = useState<SandalwoodTree[]>([]);
  const [alerts, setAlerts] = useState<SecurityAlert[]>([]);
  const [stats, setStats] = useState<{ estimatedMaturityPercent: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifications, setNotifications] = useState<string[]>(['Welcome to Gandha-Siri! Monitoring is active.']);

  const refreshData = async () => {
    setLoadError(null);
    try {
      const [treeList, alertList, statPayload] = await Promise.all([
        api.fetchTrees(),
        api.fetchAlerts(),
        api.fetchStats(),
      ]);
      setTrees(treeList);
      setAlerts(alertList);
      setStats(statPayload);
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : 'Failed to reach Gandha-Siri API');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void refreshData();
  }, []);

  const growthChartData = useMemo(() => {
    const base = GROWTH_TEMPLATE.map((r) => ({ ...r }));
    if (trees.length) {
      const avgGirth = trees.reduce((s, t) => s + t.girth, 0) / trees.length;
      const avgHeight = trees.reduce((s, t) => s + t.height, 0) / trees.length;
      base[base.length - 1] = {
        ...base[base.length - 1],
        girth: Math.round(avgGirth * 10) / 10,
        height: Math.round(avgHeight * 10) / 10,
      };
    }
    return base;
  }, [trees]);

  const filteredTrees = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return trees;
    return trees.filter(
      (t) =>
        t.id.toLowerCase().includes(q) ||
        t.farmerName.toLowerCase().includes(q) ||
        t.notes.toLowerCase().includes(q),
    );
  }, [trees, searchQuery]);

  const addNotification = (msg: string) => {
    setNotifications((prev) => [msg, ...prev].slice(0, 5));
  };

  const handlePanic = () => {
    const send = async (lat?: number, lng?: number) => {
      try {
        const alert = await api.postPanic({ lat, lng });
        addNotification(`Emergency logged (${alert.id}). Forest authorities notified.`);
        await refreshData();
      } catch (e) {
        alert(e instanceof Error ? e.message : 'Could not send panic alert');
      }
    };

    if (!navigator.geolocation) {
      void send();
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => void send(pos.coords.latitude, pos.coords.longitude),
      () => void send(),
    );
  };

  const handleDeleteTree = async (id: string) => {
    if (!globalThis.confirm?.('Remove this tree record from the ledger?')) return;
    try {
      await api.deleteTree(id);
      addNotification(`Removed ${id} from registry.`);
      await refreshData();
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Delete failed');
    }
  };

  return (
    <div className="min-h-screen bg-cream flex flex-col md:flex-row font-sans">
      {/* Sidebar - Desktop */}
      <nav className="hidden md:flex flex-col w-64 bg-forest-dark text-white p-6 gap-8 shrink-0 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="flex items-center gap-3 mb-4">
          <div className="bg-sandal p-2 rounded-xl shadow-inner">
             <TreeDeciduous className="text-forest-dark w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">Gandha-Siri</h1>
            <p className="text-[10px] text-white/60 uppercase tracking-widest font-bold">Smart Protection</p>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <NavItem icon={<LineChart />} label="Dashboard" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
          <NavItem icon={<TreeDeciduous />} label="Tree Records" active={activeTab === 'trees'} onClick={() => setActiveTab('trees')} />
          <NavItem icon={<MapIcon />} label="Geo-Mapping" active={activeTab === 'map'} onClick={() => setActiveTab('map')} />
          <NavItem icon={<AlertTriangle />} label="Security Alerts" active={activeTab === 'alerts'} onClick={() => setActiveTab('alerts')} />
          <NavItem icon={<MessageSquare />} label="AI Advisor" active={activeTab === 'ai'} onClick={() => setActiveTab('ai')} />
          <NavItem icon={<FileText />} label="Legal Hub" active={activeTab === 'legal'} onClick={() => setActiveTab('legal')} />
        </div>

        <div className="mt-auto pt-8 border-t border-white/10 flex flex-col gap-4">
             <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-sandal border-2 border-white flex items-center justify-center text-forest-dark font-bold">
                   RH
                </div>
                <div>
                   <p className="text-sm font-bold">Ramesh Hegde</p>
                   <p className="text-[10px] bg-forest-dark px-2 py-0.5 rounded text-sandal border border-sandal/30 uppercase tracking-tight">Verified Owner</p>
                </div>
             </div>
             <button 
                onClick={handlePanic}
                className="w-full bg-alert-red text-white rounded-xl py-3 flex items-center justify-center gap-2 font-bold shadow-lg uppercase tracking-tight active:scale-95 transition-all"
             >
                <Shield className="w-4 h-4" />
                Report Intrusion
             </button>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8 pb-32 md:pb-8">
        {/* Header */}
        <header className="flex items-center justify-between">
           <div>
              <h2 className="text-2xl font-black text-forest-dark capitalize tracking-tight">{activeTab.replace('-', ' ')}</h2>
              <p className="text-earth text-sm font-medium uppercase tracking-tight">Ecosystem Monitoring Portal</p>
           </div>
           <div className="flex gap-3">
              <div className="hidden lg:flex items-center bg-white border border-border-nature rounded-xl px-4 py-2 w-64 shadow-sm">
                 <Search className="w-4 h-4 text-earth/30 mr-2" />
                 <input type="text" placeholder="Search trees..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="bg-transparent border-none text-sm outline-none w-full" />
              </div>
              <button className="relative p-2 bg-white rounded-xl border border-border-nature shadow-sm">
                 <Bell className="w-5 h-5 text-forest" />
                 <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-alert-red rounded-full border-2 border-white"></span>
              </button>
           </div>
        </header>

        {loadError && (
          <div className="rounded-2xl border border-alert-red/30 bg-red-50 px-4 py-3 text-sm text-red-800 flex flex-wrap items-center justify-between gap-3">
            <span><strong>Backend:</strong> {loadError}. Ensure <code className="font-mono bg-white/60 px-1 rounded">npm run dev</code> is running (starts API + web).</span>
            <button type="button" onClick={() => void refreshData()} className="btn-primary py-2 text-[10px]">Retry</button>
          </div>
        )}

        {loading && (
          <div className="flex items-center gap-2 text-earth text-sm font-medium">
            <Loader2 className="w-4 h-4 animate-spin" /> Loading ledger from Gandha-Siri API…
          </div>
        )}

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                 <StatCard icon={<TreeDeciduous />} label="Total Trees" value={trees.length.toString()} color="bg-forest" />
                 <StatCard icon={<LineChart />} label="Avg. Maturity" value={stats ? `${stats.estimatedMaturityPercent}%` : '—'} color="bg-sandal" />
                 <StatCard icon={<Shield />} label="Security Status" value="Active" color="bg-forest-dark" />
                 <StatCard icon={<MessageSquare />} label="AI Guidance" value="Ready" color="bg-earth" />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                 <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-border-nature shadow-sm overflow-hidden">
                    <div className="flex items-center justify-between mb-6">
                       <h3 className="font-bold text-forest-dark">Tree Growth Metrics</h3>
                       <p className="text-[10px] text-earth uppercase tracking-widest font-bold">Synced with registry averages</p>
                    </div>
                    <div className="h-[250px] w-full">
                       <ResponsiveContainer width="100%" height="100%">
                         <AreaChart data={growthChartData}>
                           <defs>
                             <linearGradient id="colorGirth" x1="0" y1="0" x2="0" y2="1">
                               <stop offset="5%" stopColor="#2D6A4F" stopOpacity={0.1}/>
                               <stop offset="95%" stopColor="#2D6A4F" stopOpacity={0}/>
                             </linearGradient>
                           </defs>
                           <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F0F0E0" />
                           <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#6B705C', fontWeight: 'bold'}} />
                           <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#6B705C', fontWeight: 'bold'}} />
                           <Tooltip contentStyle={{borderRadius: '12px', border: '1px solid #E0E0D6', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                           <Area type="monotone" dataKey="girth" stroke="#2D6A4F" strokeWidth={3} fillOpacity={1} fill="url(#colorGirth)" />
                         </AreaChart>
                       </ResponsiveContainer>
                    </div>
                 </div>

                 <div className="bg-forest-dark text-white rounded-3xl p-6 flex flex-col gap-6 shadow-xl relative overflow-hidden">
                    <div className="absolute -top-10 -right-10 w-32 h-32 bg-sandal/10 rounded-full"></div>
                    <h3 className="font-bold tracking-tight">Security Protocol</h3>
                    <div className="space-y-4 text-xs font-medium">
                       <CheckItem label="Boundary Fencing" checked={true} />
                       <CheckItem label="GPS Geo-Fencing" checked={true} />
                       <CheckItem label="Vibration Analysis" checked={true} />
                       <CheckItem label="Night Patrol" checked={false} />
                    </div>
                    <button className="mt-auto w-full py-3 bg-white/10 hover:bg-white/20 rounded-xl text-[10px] font-black uppercase tracking-widest transition-colors border border-white/10">
                       Run Security Audit
                    </button>
                 </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                 <div className="bg-white rounded-3xl p-6 border border-border-nature shadow-sm">
                    <h3 className="font-bold mb-4 text-forest-dark">Asset Inventory</h3>
                    <div className="space-y-3">
                       {filteredTrees.slice(0, 6).map(t => (
                         <div key={t.id} className="flex items-center justify-between p-3 rounded-xl bg-cream cursor-pointer hover:bg-cream/50 transition-colors border border-transparent hover:border-border-nature">
                            <div className="flex items-center gap-3">
                               <div className="w-10 h-10 bg-sandal/20 rounded-lg flex items-center justify-center text-sandal font-black text-xs border border-sandal/30">
                                  {t.id.split('-')[1]}
                               </div>
                               <div>
                                  <p className="text-sm font-bold text-forest-dark">{t.id}</p>
                                  <p className="text-[10px] text-earth font-bold uppercase tracking-tight">Girth: {t.girth}cm • Age: {t.treeAge}y</p>
                               </div>
                            </div>
                            <div className="text-right">
                               <span className="px-2 py-1 rounded-full bg-forest/10 text-forest text-[9px] font-black uppercase">ACTIVE</span>
                            </div>
                         </div>
                       ))}
                       <button 
                         onClick={() => setActiveTab('trees')}
                         className="w-full text-center py-2 text-earth font-bold text-[10px] uppercase tracking-widest hover:text-forest transition-colors mt-2"
                       >
                         View Full Registry
                        </button>
                    </div>
                 </div>

                 <div className="bg-sandal rounded-3xl p-8 flex flex-col items-center justify-center text-center gap-4 shadow-lg shadow-sandal/20">
                    <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center text-white border-2 border-white/30 backdrop-blur-sm">
                       <Shield className="w-8 h-8" />
                    </div>
                    <div>
                       <h4 className="font-black text-forest-dark uppercase tracking-tight">Legal Compliance</h4>
                       <p className="text-xs text-forest-dark/70 mt-1 uppercase tracking-widest font-bold">Permits & Regulations</p>
                    </div>
                    <button className="bg-forest-dark text-white px-8 py-3 rounded-xl text-xs font-black uppercase tracking-widest shadow-xl active:scale-95 transition-all">
                       Verify Status
                    </button>
                 </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'trees' && (
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              <div className="flex items-center justify-between">
                 <h3 className="font-bold text-xl">Inventory Management</h3>
                 <button 
                   onClick={() => setShowAddModal(true)}
                   className="btn-primary flex items-center gap-2"
                 >
                    <Plus className="w-4 h-4" />
                    Register New Tree
                 </button>
              </div>

              <div className="bg-white rounded-2xl border border-forest/10 shadow-sm overflow-hidden">
                 <table className="w-full text-left">
                    <thead className="bg-cream/50 text-[10px] uppercase tracking-widest text-forest/50">
                       <tr>
                          <th className="p-4">Tree ID</th>
                          <th className="p-4">Age (Yrs)</th>
                          <th className="p-4">Girth (cm)</th>
                          <th className="p-4">Health</th>
                          <th className="p-4">Location</th>
                          <th className="p-4 text-right">Action</th>
                       </tr>
                    </thead>
                    <tbody className="text-sm">
                       {filteredTrees.map(t => (
                         <tr key={t.id} className="border-t border-forest/5 hover:bg-cream/20 transition-colors">
                            <td className="p-4 font-bold">{t.id}</td>
                            <td className="p-4">{t.treeAge}</td>
                            <td className="p-4">{t.girth}</td>
                            <td className="p-4">
                               <span className={cn(
                                 "px-2 py-1 rounded-lg text-[10px] font-bold",
                                 t.healthStatus === 'Excellent' ? "bg-green-100 text-green-700" : t.healthStatus === 'Good' ? "bg-yellow-100 text-yellow-700" : "bg-orange-50 text-orange-800"
                               )}>
                                 {t.healthStatus}
                               </span>
                            </td>
                            <td className="p-4 font-mono text-[10px]">{t.location.lat.toFixed(2)}, {t.location.lng.toFixed(2)}</td>
                            <td className="p-4 text-right flex justify-end gap-1">
                               <button type="button" className="text-forest/40 hover:text-forest transition-colors p-1" title="Record">
                                  <FileText className="w-4 h-4" />
                               </button>
                               <button
                                 type="button"
                                 className="text-forest/40 hover:text-alert-red transition-colors p-1"
                                 title="Remove record"
                                 onClick={() => void handleDeleteTree(t.id)}
                               >
                                  <Trash2 className="w-4 h-4" />
                               </button>
                            </td>
                         </tr>
                       ))}
                    </tbody>
                 </table>
              </div>
            </motion.div>
          )}

          {activeTab === 'map' && (
            <motion.div 
               initial={{ opacity: 0, scale: 0.95 }}
               animate={{ opacity: 1, scale: 1 }}
               className="h-[calc(100vh-200px)] flex flex-col gap-4"
            >
               <MapView trees={trees} />
            </motion.div>
          )}

          {activeTab === 'alerts' && (
             <motion.div 
               initial={{ opacity: 0, y: 20 }}
               animate={{ opacity: 1, y: 0 }}
               className="space-y-6"
             >
                <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-6 flex items-center justify-between">
                   <div className="flex items-center gap-4 text-red-700">
                      <div className="bg-red-100 p-3 rounded-xl shrink-0">
                         <AlertTriangle className="w-6 h-6" />
                      </div>
                      <div>
                         <h4 className="font-bold">Real-time Vigilance Active</h4>
                         <p className="text-sm opacity-80 uppercase tracking-tight font-medium">Monitoring tree vibration & human presence sensors</p>
                      </div>
                   </div>
                </div>

                <div className="space-y-4">
                   {alerts.map((a) => (
                     <div key={a.id}>
                       <AlertItem
                         type={a.type}
                         time={formatAlertTime(a.timestamp)}
                         status={a.status}
                         description={a.description}
                       />
                     </div>
                   ))}
                   {alerts.length === 0 && !loading && (
                     <p className="text-earth text-sm font-medium">No security events logged yet.</p>
                   )}
                </div>
             </motion.div>
          )}

          {activeTab === 'ai' && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-8"
            >
               <AIChatbot />
               <div className="space-y-6">
                  <div className="bg-white rounded-2xl p-6 border border-border-nature shadow-sm">
                     <h3 className="font-bold mb-4 text-forest-dark">Tree Prediction Report</h3>
                     <div className="bg-cream p-4 rounded-xl space-y-4">
                        <div className="flex justify-between items-center text-sm">
                           <span>Estimated Heartwood Readiness:</span>
                           <span className="font-bold text-forest">8.5 / 10</span>
                        </div>
                        <div className="w-full bg-forest/10 h-2 rounded-full overflow-hidden">
                           <div className="bg-forest h-full w-[85%]"></div>
                        </div>
                        <p className="text-xs text-earth italic leading-relaxed uppercase tracking-tight font-bold">
                           AI Inference: Tree TR-001 is entering peak oil accumulation phase. Projected harvest window: May 2028.
                        </p>
                     </div>
                  </div>

                  <div className="bg-forest-dark text-white p-6 rounded-3xl shadow-xl space-y-4">
                     <h3 className="font-bold">AI Wisdom of the Day</h3>
                     <div className="p-4 bg-white/10 rounded-xl border border-white/10">
                         <p className="text-sm italic leading-relaxed">
                           "Sustainable planting density for Santalum album is approximately 400 trees per acre. Overcrowding reduces heartwood development."
                         </p>
                     </div>
                  </div>
               </div>
            </motion.div>
          )}

          {activeTab === 'legal' && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-8"
            >
               <div className="bg-white rounded-3xl p-8 border border-border-nature shadow-sm space-y-6">
                  <div className="flex items-center gap-4 mb-4">
                     <div className="bg-sandal/20 p-3 rounded-2xl text-sandal">
                        <FileText className="w-6 h-6" />
                     </div>
                     <h3 className="text-xl font-bold text-forest-dark uppercase tracking-tight">Legal Knowledge Hub</h3>
                  </div>
                  
                  <div className="space-y-4">
                     <LegalSection title="Karnataka Forest Act" text="Sandalwood tree ownership is permitted, but felling requires explicit permission from the DCF of the respective jurisdiction." />
                     <LegalSection title="Transport Rules" text="A valid transit permit (TP) is mandatory for moving any sandalwood heartwood or roots across district lines." />
                     <LegalSection title="Harvesting Rights" text="75% of the market value is typically awarded to the farmer after government extraction costs and processing." />
                  </div>

                  <button className="w-full btn-primary py-4 mt-4">
                     Generate Legal Certificate
                  </button>
               </div>

               <div className="space-y-6">
                  <div className="bg-forest-dark text-white rounded-3xl p-8 shadow-xl">
                     <h4 className="font-bold mb-4">Forest Dept. Contacts</h4>
                     <div className="space-y-4 text-sm font-medium">
                        <div className="flex justify-between border-b border-white/10 pb-2">
                           <span className="opacity-60">Emergency (Smuggling)</span>
                           <span className="text-sandal font-black">1926</span>
                        </div>
                        <div className="flex justify-between border-b border-white/10 pb-2">
                           <span className="opacity-60">Local Range Officer</span>
                           <span className="text-sandal font-black">+91 948XXXXXXX</span>
                        </div>
                     </div>
                  </div>

                  <div className="bg-sandal/10 border-2 border-dashed border-sandal/40 rounded-3xl p-8 flex flex-col items-center text-center">
                     <Bell className="w-10 h-10 text-sandal mb-4" />
                     <h4 className="font-bold text-forest-dark uppercase">Sustainability Impact</h4>
                     <p className="text-xs text-earth mt-2 font-bold leading-relaxed">
                        Your plantation has sequestered approximately 12.4 tonnes of CO2 this year. You are eligible for Carbon Credit evaluation.
                     </p>
                  </div>
               </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Mobile Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-forest/10 flex justify-around p-4 z-40">
        <MobileNavItem icon={<LineChart />} active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
        <MobileNavItem icon={<TreeDeciduous />} active={activeTab === 'trees'} onClick={() => setActiveTab('trees')} />
        <MobileNavItem icon={<MapIcon />} active={activeTab === 'map'} onClick={() => setActiveTab('map')} />
        <MobileNavItem icon={<FileText />} active={activeTab === 'legal'} onClick={() => setActiveTab('legal')} />
        <MobileNavItem icon={<MessageSquare />} active={activeTab === 'ai'} onClick={() => setActiveTab('ai')} />
      </nav>

      <RegisterTreeModal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        onCreated={async () => {
          await refreshData();
          addNotification('New tree registered in the digital ledger.');
        }}
      />
    </div>
  );
}

function formatAlertTime(iso: string): string {
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return iso;
  const diff = Date.now() - t;
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 48) return `${hrs} hour${hrs === 1 ? '' : 's'} ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days} day${days === 1 ? '' : 's'} ago`;
  return new Date(t).toLocaleString();
}

function RegisterTreeModal({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: () => void | Promise<void>;
}) {
  const [farmerName, setFarmerName] = useState('Bhavana S.');
  const [treeAge, setTreeAge] = useState('');
  const [girth, setGirth] = useState('');
  const [height, setHeight] = useState('');
  const [healthStatus, setHealthStatus] = useState<SandalwoodTree['healthStatus']>('Good');
  const [notes, setNotes] = useState('');
  const [lat, setLat] = useState('12.9716');
  const [lng, setLng] = useState('77.5946');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setSubmitting(false);
  }, [open]);

  const captureGeo = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not available in this browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude.toFixed(6));
        setLng(pos.coords.longitude.toFixed(6));
      },
      () => alert('Could not read GPS. Enter coordinates manually.'),
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const age = Number(treeAge);
    const g = Number(girth);
    const h = height === '' ? NaN : Number(height);
    const la = Number(lat);
    const ln = Number(lng);
    if (!farmerName.trim() || !Number.isFinite(age) || age < 0) {
      alert('Please enter a valid farmer name and tree age.');
      return;
    }
    if (!Number.isFinite(g) || g <= 0) {
      alert('Please enter girth (cm).');
      return;
    }
    if (!Number.isFinite(la) || !Number.isFinite(ln)) {
      alert('Please enter valid latitude and longitude.');
      return;
    }

    setSubmitting(true);
    try {
      await api.createTree({
        farmerName: farmerName.trim(),
        treeAge: age,
        girth: g,
        height: Number.isFinite(h) && h > 0 ? h : Math.max(1, age * 0.5),
        location: { lat: la, lng: ln },
        healthStatus,
        notes: notes.trim() || '—',
      });
      await onCreated();
      setTreeAge('');
      setGirth('');
      setHeight('');
      setNotes('');
      onClose();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-forest/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white rounded-3xl w-full max-w-lg p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-bold">Register New Tree</h3>
          <button type="button" onClick={onClose} className="text-forest/40 hover:text-forest">
            ✕
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] uppercase font-bold text-forest/50">Farmer Name</label>
              <input
                type="text"
                value={farmerName}
                onChange={(e) => setFarmerName(e.target.value)}
                className="w-full border border-forest/10 rounded-xl p-3 text-sm"
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] uppercase font-bold text-forest/50">Tree Age (Yrs)</label>
              <input
                type="number"
                min={0}
                placeholder="e.g. 5"
                value={treeAge}
                onChange={(e) => setTreeAge(e.target.value)}
                className="w-full border border-forest/10 rounded-xl p-3 text-sm"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] uppercase font-bold text-forest/50">Girth (cm)</label>
              <input
                type="number"
                min={1}
                step={0.1}
                placeholder="e.g. 32"
                value={girth}
                onChange={(e) => setGirth(e.target.value)}
                className="w-full border border-forest/10 rounded-xl p-3 text-sm"
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] uppercase font-bold text-forest/50">Height (m)</label>
              <input
                type="number"
                min={0}
                step={0.1}
                placeholder="Optional"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                className="w-full border border-forest/10 rounded-xl p-3 text-sm"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] uppercase font-bold text-forest/50">Health status</label>
            <select
              value={healthStatus}
              onChange={(e) => setHealthStatus(e.target.value as SandalwoodTree['healthStatus'])}
              className="w-full border border-forest/10 rounded-xl p-3 text-sm bg-white"
            >
              <option value="Excellent">Excellent</option>
              <option value="Good">Good</option>
              <option value="Fair">Fair</option>
              <option value="Poor">Poor</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] uppercase font-bold text-forest/50">Notes</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              placeholder="Soil, irrigation, pests…"
              className="w-full border border-forest/10 rounded-xl p-3 text-sm resize-none"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] uppercase font-bold text-forest/50">GPS Coordinates</label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={lat}
                onChange={(e) => setLat(e.target.value)}
                placeholder="Latitude"
                className="flex-1 border border-forest/10 rounded-xl p-3 text-sm font-mono"
              />
              <input
                type="text"
                value={lng}
                onChange={(e) => setLng(e.target.value)}
                placeholder="Longitude"
                className="flex-1 border border-forest/10 rounded-xl p-3 text-sm font-mono"
              />
              <button
                type="button"
                onClick={captureGeo}
                className="bg-forest text-white px-4 rounded-xl text-xs font-bold uppercase tracking-widest whitespace-nowrap"
              >
                Auto-Tag
              </button>
            </div>
          </div>

          <button type="submit" disabled={submitting} className="w-full btn-primary py-4 disabled:opacity-60">
            {submitting ? 'Saving…' : 'Register System Record'}
          </button>
        </form>
      </motion.div>
    </div>
  );
}

function LegalSection({ title, text }: { title: string; text: string }) {
  return (
    <div className="p-4 bg-cream/50 rounded-2xl border border-border-nature/50">
       <h5 className="text-xs font-black text-forest-dark uppercase tracking-widest mb-1">{title}</h5>
       <p className="text-xs text-earth font-medium leading-relaxed">{text}</p>
    </div>
  );
}

function NavItem({ icon, label, active, onClick }: { icon: any, label: string, active: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex items-center gap-3 px-4 py-3 rounded-2xl transition-all",
        active ? "bg-cream text-forest shadow-md" : "text-white/70 hover:bg-white/10"
      )}
    >
      <span className="shrink-0">{icon}</span>
      <span className="text-sm font-semibold">{label}</span>
      {active && <motion.div layoutId="active-pill" className="ml-auto w-1.5 h-1.5 bg-forest rounded-full" />}
    </button>
  );
}

function MobileNavItem({ icon, active, onClick }: { icon: any, active: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "p-2 rounded-xl transition-all",
        active ? "text-forest bg-forest/10" : "text-forest/30"
      )}
    >
      {icon}
    </button>
  );
}

function StatCard({ icon, label, value, color }: { icon: any, label: string, value: string, color: string }) {
  return (
    <div className="bg-white rounded-2xl p-4 border border-border-nature shadow-sm flex items-center gap-4">
       <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center text-white shadow-inner", color)}>
          {icon}
       </div>
       <div>
          <p className="text-[10px] uppercase font-bold text-earth tracking-widest mb-0.5">{label}</p>
          <p className="text-xl font-black text-forest-dark">{value}</p>
       </div>
    </div>
  );
}

function CheckItem({ label, checked }: { label: string, checked: boolean }) {
  return (
    <div className="flex items-center justify-between opacity-80 hover:opacity-100 transition-opacity">
       <span>{label}</span>
       <div className={cn("w-5 h-5 rounded-md border flex items-center justify-center", checked ? "bg-white border-white text-forest" : "border-white/20")}>
          {checked && <div className="w-1.5 h-1.5 bg-forest rounded-full" />}
       </div>
    </div>
  );
}

function AlertItem({ type, time, status, description }: { type: string, time: string, status: string, description: string }) {
  return (
    <div className="bg-white rounded-2xl p-6 border border-border-nature shadow-sm flex flex-col gap-3">
       <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
             <div className="w-1.5 h-1.5 bg-alert-red rounded-full shadow-[0_0_8px_rgba(188,71,73,0.6)]" />
             <h4 className="font-bold text-sm uppercase tracking-tight text-forest-dark">{type}</h4>
          </div>
          <span className="text-[10px] text-earth font-bold">{time}</span>
       </div>
       <p className="text-xs text-earth font-medium leading-relaxed">{description}</p>
       <div className="flex items-center justify-between pt-2 border-t border-cream">
          <span className={cn(
            "text-[9px] font-black uppercase px-2 py-1 rounded-lg",
            status === 'Resolved' ? "bg-forest/10 text-forest" 
              : status === 'Pending' ? "bg-blue-50 text-blue-800"
              : "bg-sandal/20 text-sandal"
          )}>
            {status}
          </span>
          <button className="text-[10px] font-black text-earth hover:text-forest-dark uppercase tracking-widest">Logs</button>
       </div>
    </div>
  );
}
