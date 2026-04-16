import { useProduction } from "@/hooks/use-production";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Terminal, Activity, Plus, FileText, Settings, Trash2, Edit2, RotateCcw, Send } from "lucide-react";
import { format, parseISO } from "date-fns";
import { id } from "date-fns/locale";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip } from 'recharts';
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";

const WHATSAPP_PHONE_KEY = "cyber_farm_whatsapp_phone";
const WHATSAPP_AUTO_KEY = "cyber_farm_whatsapp_auto";

type ReportEntry = {
  date: string;
  cropName: string;
  weight: number;
  notes?: string;
};

function normalizeWhatsappNumber(value: string) {
  const digits = value.replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  return digits;
}

function buildReportMessage(entry: ReportEntry) {
  const reportDate = format(parseISO(entry.date), "dd MMMM yyyy", { locale: id });
  return [
    "LAPORAN PANEN CYBER FARM",
    `Tanggal: ${reportDate}`,
    `Komoditas: ${entry.cropName}`,
    `Berat: ${entry.weight.toFixed(2)} KG`,
    entry.notes ? `Catatan: ${entry.notes}` : "Catatan: -",
    "",
    `Dikirim otomatis dari Cyber Farm pada ${format(new Date(), "dd MMMM yyyy HH:mm", { locale: id })}`,
  ].join("\n");
}

function openWhatsappReport(phoneNumber: string, entry: ReportEntry) {
  const target = normalizeWhatsappNumber(phoneNumber);
  if (!target) return false;
  const message = encodeURIComponent(buildReportMessage(entry));
  window.open(`https://wa.me/${target}?text=${message}`, "_blank", "noopener,noreferrer");
  return true;
}

export default function Dashboard() {
  const { entries, addEntry, updateEntry, deleteEntry, resetDemoData, clearData, isLoaded } = useProduction();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [whatsappPhone, setWhatsappPhone] = useState(() => localStorage.getItem(WHATSAPP_PHONE_KEY) || "");
  const [autoSendWhatsapp, setAutoSendWhatsapp] = useState(() => localStorage.getItem(WHATSAPP_AUTO_KEY) === "true");
  const [reportStatus, setReportStatus] = useState("");

  // Form state
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [cropName, setCropName] = useState('');
  const [weight, setWeight] = useState('');
  const [notes, setNotes] = useState('');

  if (!isLoaded) return <div className="min-h-screen bg-black text-primary flex items-center justify-center"><Terminal className="animate-pulse mr-2" /> MEMUAT SISTEM...</div>;

  const totalProduksi = entries.reduce((sum, e) => sum + e.weight, 0);
  
  // Calculate daily average
  const uniqueDays = new Set(entries.map(e => e.date)).size;
  const rataHarian = uniqueDays > 0 ? (totalProduksi / uniqueDays).toFixed(2) : "0.00";

  // Prepare chart data
  const chartDataMap = entries.reduce((acc, entry) => {
    acc[entry.date] = (acc[entry.date] || 0) + entry.weight;
    return acc;
  }, {} as Record<string, number>);

  const chartData = Object.keys(chartDataMap).sort().map(d => ({
    date: format(parseISO(d), 'dd MMM', { locale: id }),
    rawDate: d,
    weight: chartDataMap[d]
  }));

  const openEdit = (entry: any) => {
    setEditingId(entry.id);
    setDate(entry.date);
    setCropName(entry.cropName);
    setWeight(entry.weight.toString());
    setNotes(entry.notes || '');
    setIsAddOpen(true);
  };

  const handleSave = () => {
    if (!date || !cropName || !weight) return;
    
    const payload = {
      date,
      cropName,
      weight: parseFloat(weight),
      notes
    };

    if (editingId) {
      updateEntry(editingId, payload);
    } else {
      addEntry(payload);
      if (autoSendWhatsapp) {
        const opened = openWhatsappReport(whatsappPhone, payload);
        setReportStatus(opened ? "Laporan otomatis dibuka di WhatsApp." : "Nomor WhatsApp belum diatur.");
      }
    }
    
    setIsAddOpen(false);
    resetForm();
  };

  const saveWhatsappSettings = () => {
    const normalized = normalizeWhatsappNumber(whatsappPhone);
    setWhatsappPhone(normalized);
    localStorage.setItem(WHATSAPP_PHONE_KEY, normalized);
    localStorage.setItem(WHATSAPP_AUTO_KEY, String(autoSendWhatsapp));
    setReportStatus(normalized ? "Pengaturan WhatsApp tersimpan." : "Nomor WhatsApp dikosongkan.");
    setIsSettingsOpen(false);
  };

  const sendExistingReport = (entry: ReportEntry) => {
    const opened = openWhatsappReport(whatsappPhone, entry);
    setReportStatus(opened ? "Laporan dibuka di WhatsApp." : "Nomor WhatsApp belum diatur.");
  };

  const resetForm = () => {
    setEditingId(null);
    setDate(new Date().toISOString().split('T')[0]);
    setCropName('');
    setWeight('');
    setNotes('');
  };

  return (
    <div className="min-h-screen bg-black text-primary p-4 md:p-8 font-mono flex flex-col items-center">
      <div className="w-full max-w-6xl space-y-6">
        
        {/* Header */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-primary/30 pb-4 gap-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-primary/10 border border-primary rounded-none shadow-[0_0_10px_rgba(0,255,0,0.2)]">
              <Terminal size={24} className="text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-widest uppercase">CYBER_FARM<span className="animate-pulse">_</span></h1>
              <p className="text-primary/60 text-sm uppercase tracking-wider">Konsol Produksi Hidroponik v1.0</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Dialog open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="border-primary/50 text-primary hover:bg-primary/20 rounded-none uppercase text-xs">
                  <Settings className="w-4 h-4 mr-2" /> WhatsApp
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-black border border-primary rounded-none sm:max-w-md shadow-[0_0_30px_rgba(0,255,0,0.15)]">
                <DialogHeader>
                  <DialogTitle className="text-primary font-mono uppercase tracking-wider border-b border-primary/30 pb-2">
                    PENGATURAN LAPORAN WHATSAPP
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4 font-mono">
                  <div className="space-y-2">
                    <Label htmlFor="whatsappPhone" className="text-primary/70 uppercase text-xs">Nomor Tujuan WhatsApp</Label>
                    <Input id="whatsappPhone" placeholder="Contoh: 6281234567890" value={whatsappPhone} onChange={e => setWhatsappPhone(e.target.value)} className="bg-black border-primary/50 focus-visible:ring-primary rounded-none text-primary placeholder:text-primary/30" />
                    <p className="text-xs text-primary/40">Gunakan format 62 atau awali dengan 08, sistem akan menyesuaikan.</p>
                  </div>
                  <div className="flex items-center justify-between border border-primary/20 p-3">
                    <div>
                      <Label htmlFor="autoSendWhatsapp" className="text-primary/70 uppercase text-xs">Laporan Otomatis</Label>
                      <p className="text-xs text-primary/40 mt-1">Setiap entri baru langsung membuka laporan siap kirim di WhatsApp.</p>
                    </div>
                    <Switch id="autoSendWhatsapp" checked={autoSendWhatsapp} onCheckedChange={setAutoSendWhatsapp} />
                  </div>
                </div>
                <DialogFooter className="border-t border-primary/30 pt-4">
                  <Button variant="outline" onClick={() => setIsSettingsOpen(false)} className="rounded-none border-primary/50 hover:bg-primary/20 text-primary">BATAL</Button>
                  <Button onClick={saveWhatsappSettings} className="rounded-none bg-primary text-black hover:bg-primary/80 font-bold">
                    SIMPAN
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            <Button variant="outline" size="sm" onClick={resetDemoData} className="border-primary/50 text-primary hover:bg-primary/20 rounded-none uppercase text-xs">
              <RotateCcw className="w-4 h-4 mr-2" /> Data Demo
            </Button>
            <Button variant="outline" size="sm" onClick={clearData} className="border-destructive text-destructive hover:bg-destructive/20 rounded-none uppercase text-xs">
              <Trash2 className="w-4 h-4 mr-2" /> Hapus Semua
            </Button>
            <Dialog open={isAddOpen} onOpenChange={(open) => {
              setIsAddOpen(open);
              if (!open) resetForm();
            }}>
              <DialogTrigger asChild>
                <Button className="bg-primary text-black hover:bg-primary/80 rounded-none uppercase font-bold shadow-[0_0_15px_rgba(0,255,0,0.4)]">
                  <Plus className="w-4 h-4 mr-2" /> Tambah Entri
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-black border border-primary rounded-none sm:max-w-md shadow-[0_0_30px_rgba(0,255,0,0.15)]">
                <DialogHeader>
                  <DialogTitle className="text-primary font-mono uppercase tracking-wider border-b border-primary/30 pb-2">
                    {editingId ? 'EDIT ENTRI PRODUKSI' : 'INPUT PRODUKSI BARU'}
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4 font-mono">
                  <div className="space-y-2">
                    <Label htmlFor="date" className="text-primary/70 uppercase text-xs">Tanggal Panen</Label>
                    <Input id="date" type="date" value={date} onChange={e => setDate(e.target.value)} className="bg-black border-primary/50 focus-visible:ring-primary rounded-none text-primary" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cropName" className="text-primary/70 uppercase text-xs">Komoditas / Tanaman</Label>
                    <Input id="cropName" placeholder="Contoh: Selada Air" value={cropName} onChange={e => setCropName(e.target.value)} className="bg-black border-primary/50 focus-visible:ring-primary rounded-none text-primary placeholder:text-primary/30" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="weight" className="text-primary/70 uppercase text-xs">Berat (KG)</Label>
                    <Input id="weight" type="number" step="0.01" placeholder="0.00" value={weight} onChange={e => setWeight(e.target.value)} className="bg-black border-primary/50 focus-visible:ring-primary rounded-none text-primary placeholder:text-primary/30" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="notes" className="text-primary/70 uppercase text-xs">Catatan (Opsional)</Label>
                    <Textarea id="notes" placeholder="Catatan tambahan..." value={notes} onChange={e => setNotes(e.target.value)} className="bg-black border-primary/50 focus-visible:ring-primary rounded-none text-primary min-h-[80px] placeholder:text-primary/30" />
                  </div>
                </div>
                <DialogFooter className="border-t border-primary/30 pt-4">
                  <Button variant="outline" onClick={() => setIsAddOpen(false)} className="rounded-none border-primary/50 hover:bg-primary/20 text-primary">BATAL</Button>
                  <Button onClick={handleSave} disabled={!date || !cropName || !weight} className="rounded-none bg-primary text-black hover:bg-primary/80 font-bold">
                    SIMPAN DATA
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </header>

        <Card className="bg-card border-primary/30 rounded-none shadow-[0_0_10px_rgba(0,255,0,0.05)]">
          <CardContent className="p-3 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div>
              <div className="text-xs uppercase tracking-wider text-primary/70">Status Laporan WhatsApp</div>
              <div className="text-sm text-primary">{whatsappPhone ? `Tujuan: +${normalizeWhatsappNumber(whatsappPhone)}` : "Nomor tujuan belum diatur"}</div>
              {reportStatus && <div className="text-xs text-primary/50 mt-1">{reportStatus}</div>}
            </div>
            <div className={`text-xs uppercase border px-3 py-2 ${autoSendWhatsapp ? "border-primary/50 text-primary bg-primary/10" : "border-primary/20 text-primary/40"}`}>
              {autoSendWhatsapp ? "AUTO REPORT: AKTIF" : "AUTO REPORT: MATI"}
            </div>
          </CardContent>
        </Card>

        {/* Top Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="bg-card border-primary/30 rounded-none shadow-[0_0_10px_rgba(0,255,0,0.05)]">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs uppercase text-primary/70 font-normal flex items-center">
                <Activity className="w-4 h-4 mr-2 text-primary" /> Total Produksi (KG)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold text-primary">{totalProduksi.toFixed(2)}</div>
              <p className="text-xs text-primary/50 mt-1 uppercase">Sepanjang Waktu</p>
            </CardContent>
          </Card>
          
          <Card className="bg-card border-primary/30 rounded-none shadow-[0_0_10px_rgba(0,255,0,0.05)]">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs uppercase text-primary/70 font-normal flex items-center">
                <Activity className="w-4 h-4 mr-2 text-primary" /> Rata-rata Harian (KG)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold text-primary">{rataHarian}</div>
              <p className="text-xs text-primary/50 mt-1 uppercase">Per Hari Aktif</p>
            </CardContent>
          </Card>
          
          <Card className="bg-card border-primary/30 rounded-none shadow-[0_0_10px_rgba(0,255,0,0.05)]">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs uppercase text-primary/70 font-normal flex items-center">
                <FileText className="w-4 h-4 mr-2 text-primary" /> Total Entri
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold text-primary">{entries.length}</div>
              <p className="text-xs text-primary/50 mt-1 uppercase">Data Tercatat</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Area */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Chart Section */}
          <Card className="bg-card border-primary/30 rounded-none shadow-[0_0_10px_rgba(0,255,0,0.05)] lg:col-span-2 flex flex-col">
            <CardHeader className="border-b border-primary/20 pb-3">
              <CardTitle className="text-sm uppercase tracking-wider text-primary">TREN PRODUKSI</CardTitle>
            </CardHeader>
            <CardContent className="flex-1 p-0 min-h-[300px] pt-4">
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorWeight" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--primary)/0.1)" vertical={false} />
                    <XAxis dataKey="date" stroke="hsl(var(--primary)/0.5)" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="hsl(var(--primary)/0.5)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `${val}kg`} />
                    <RechartsTooltip 
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--primary)/0.5)', borderRadius: '0', color: 'hsl(var(--primary))' }}
                      itemStyle={{ color: 'hsl(var(--primary))' }}
                      labelStyle={{ color: 'hsl(var(--primary)/0.7)', marginBottom: '4px' }}
                    />
                    <Area type="monotone" dataKey="weight" name="Berat" stroke="hsl(var(--primary))" strokeWidth={2} fillOpacity={1} fill="url(#colorWeight)" />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full w-full flex items-center justify-center text-primary/40 uppercase text-sm border-dashed border border-primary/20 m-4 w-[calc(100%-2rem)]">
                  TIDAK ADA DATA GRAFIK
                </div>
              )}
            </CardContent>
          </Card>

          {/* Logs Section */}
          <Card className="bg-card border-primary/30 rounded-none shadow-[0_0_10px_rgba(0,255,0,0.05)] flex flex-col h-[400px] lg:h-auto">
            <CardHeader className="border-b border-primary/20 pb-3 flex flex-row items-center justify-between">
              <CardTitle className="text-sm uppercase tracking-wider text-primary">LOG DATA TERAKHIR</CardTitle>
              <div className="h-2 w-2 rounded-full bg-primary animate-pulse"></div>
            </CardHeader>
            <CardContent className="flex-1 p-0 overflow-y-auto custom-scrollbar">
              {entries.length > 0 ? (
                <div className="divide-y divide-primary/10">
                  {[...entries].sort((a, b) => b.createdAt - a.createdAt).map(entry => (
                    <div key={entry.id} className="p-3 hover:bg-primary/5 group transition-colors flex justify-between items-start">
                      <div>
                        <div className="text-xs text-primary/60 mb-1">{format(parseISO(entry.date), 'dd MMM yyyy', { locale: id })}</div>
                        <div className="font-bold text-sm uppercase">{entry.cropName}</div>
                        {entry.notes && <div className="text-xs text-primary/50 mt-1 italic">{entry.notes}</div>}
                      </div>
                      <div className="flex flex-col items-end">
                        <div className="text-sm font-bold text-primary bg-primary/10 px-2 py-1 border border-primary/30 mb-2">
                          {entry.weight} KG
                        </div>
                        <div className="flex gap-2 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => sendExistingReport(entry)} className="text-primary hover:text-primary/70 p-1" title="Kirim laporan WhatsApp">
                            <Send className="w-3 h-3" />
                          </button>
                          <button onClick={() => openEdit(entry)} className="text-primary hover:text-primary/70 p-1">
                            <Edit2 className="w-3 h-3" />
                          </button>
                          <button onClick={() => deleteEntry(entry.id)} className="text-destructive hover:text-destructive/70 p-1">
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="h-full w-full flex items-center justify-center text-primary/40 uppercase text-sm p-4 text-center">
                  LOG KOSONG. TAMBAHKAN ENTRI UNTUK MEMULAI.
                </div>
              )}
            </CardContent>
          </Card>
          
        </div>
        
        <footer className="pt-6 border-t border-primary/20 text-center text-xs text-primary/40 uppercase tracking-widest flex items-center justify-between">
          <span>CYBER_FARM OS v1.0</span>
          <span>STATUS: ONLINE</span>
        </footer>
      </div>
    </div>
  );
}
