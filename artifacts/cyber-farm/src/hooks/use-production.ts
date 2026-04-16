import { useState, useEffect } from 'react';

export type ProductionEntry = {
  id: string;
  date: string;
  cropName: string;
  weight: number;
  notes?: string;
  createdAt: number;
};

const STORAGE_KEY = 'cyber_farm_production_data';

const DEMO_DATA: ProductionEntry[] = [
  { id: '1', date: new Date(Date.now() - 4 * 86400000).toISOString().split('T')[0], cropName: 'Selada Air', weight: 4.5, notes: 'Panen rak A', createdAt: Date.now() - 400000 },
  { id: '2', date: new Date(Date.now() - 3 * 86400000).toISOString().split('T')[0], cropName: 'Bayam Merah', weight: 3.2, notes: 'Panen rak B', createdAt: Date.now() - 300000 },
  { id: '3', date: new Date(Date.now() - 2 * 86400000).toISOString().split('T')[0], cropName: 'Kangkung', weight: 6.0, notes: '', createdAt: Date.now() - 200000 },
  { id: '4', date: new Date(Date.now() - 1 * 86400000).toISOString().split('T')[0], cropName: 'Pakcoy', weight: 5.5, notes: 'Cuaca panas', createdAt: Date.now() - 100000 },
  { id: '5', date: new Date().toISOString().split('T')[0], cropName: 'Selada Air', weight: 4.8, notes: 'Panen rak C', createdAt: Date.now() },
];

export function useProduction() {
  const [entries, setEntries] = useState<ProductionEntry[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setEntries(JSON.parse(stored));
      } catch (e) {
        console.error("Failed to parse stored production data", e);
      }
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    }
  }, [entries, isLoaded]);

  const addEntry = (entry: Omit<ProductionEntry, 'id' | 'createdAt'>) => {
    const newEntry: ProductionEntry = {
      ...entry,
      id: Math.random().toString(36).substring(2, 9),
      createdAt: Date.now(),
    };
    setEntries(prev => [...prev, newEntry]);
  };

  const updateEntry = (id: string, updated: Partial<Omit<ProductionEntry, 'id' | 'createdAt'>>) => {
    setEntries(prev => prev.map(entry => 
      entry.id === id ? { ...entry, ...updated } : entry
    ));
  };

  const deleteEntry = (id: string) => {
    setEntries(prev => prev.filter(entry => entry.id !== id));
  };

  const resetDemoData = () => {
    setEntries(DEMO_DATA);
  };
  
  const clearData = () => {
    setEntries([]);
  };

  return {
    entries,
    addEntry,
    updateEntry,
    deleteEntry,
    resetDemoData,
    clearData,
    isLoaded
  };
}
