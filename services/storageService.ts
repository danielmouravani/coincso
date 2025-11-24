import { 
  collection, 
  addDoc, 
  query, 
  where, 
  getDocs, 
  doc,
  deleteDoc
} from 'firebase/firestore';
import { db, isFirebaseEnabled } from '../firebaseConfig';
import { Collection, Deposit, MonthSummary } from '../types';

// Nome das coleções
const COLL_COLLECTIONS = 'collections';
const COLL_DEPOSITS = 'deposits';

// Chaves para LocalStorage (Fallback caso Firebase falhe)
const LOCAL_COLLECTIONS_KEY = 'coffee_collections_local';
const LOCAL_DEPOSITS_KEY = 'coffee_deposits_local';

// --- Helpers do LocalStorage ---
const getLocalData = (key: string) => {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : [];
};

const setLocalData = (key: string, data: any[]) => {
  localStorage.setItem(key, JSON.stringify(data));
};

// --- Helper de Erro ---
const handleFirebaseError = (error: any) => {
  console.error("🔥 Erro Firebase:", error);
  if (error.code === 'permission-denied') {
    alert("ERRO DE PERMISSÃO: O Firebase bloqueou o acesso.\n\nVá no Console do Firebase > Firestore Database > Regras e altere para:\nallow read, write: if true;");
  } else if (error.code === 'unavailable') {
    alert("ERRO DE CONEXÃO: Verifique sua internet ou se o cliente está offline.");
  }
  throw error;
};

// --- Métodos de Leitura/Escrita ---

export const addCollection = async (data: Omit<Collection, 'id' | 'monthKey' | 'createdAt'>): Promise<void> => {
  const monthKey = data.date.substring(0, 7); // YYYY-MM
  const newRecord = {
    ...data,
    monthKey,
    createdAt: Date.now(),
  };

  if (isFirebaseEnabled && db) {
    try {
      console.log("🔥 Tentando salvar coleta no Firebase...", newRecord);
      await addDoc(collection(db, COLL_COLLECTIONS), newRecord);
      console.log("✅ Coleta salva no Firebase com sucesso!");
    } catch (error) {
      handleFirebaseError(error);
    }
  } else {
    // LOCAL MODE
    console.log("💾 Salvando coleta no LocalStorage (Offline Mode)");
    const items = getLocalData(LOCAL_COLLECTIONS_KEY);
    items.push({ id: crypto.randomUUID(), ...newRecord });
    setLocalData(LOCAL_COLLECTIONS_KEY, items);
  }
};

export const addDeposit = async (data: Omit<Deposit, 'id' | 'monthKey' | 'createdAt'>): Promise<void> => {
  const monthKey = data.date.substring(0, 7);

  if (isFirebaseEnabled && db) {
    try {
      console.log("🔥 Processando depósito no Firebase para:", monthKey);
      
      // 1. Limpar anterior (regra de negócio: apenas um depósito por mês)
      const q = query(collection(db, COLL_DEPOSITS), where("monthKey", "==", monthKey));
      const querySnapshot = await getDocs(q);
      
      const deletePromises = querySnapshot.docs.map(docSnap => 
        deleteDoc(doc(db, COLL_DEPOSITS, docSnap.id))
      );
      await Promise.all(deletePromises);

      // 2. Salvar
      await addDoc(collection(db, COLL_DEPOSITS), {
        date: data.date,
        amount: data.amount,
        monthKey,
        createdAt: Date.now(),
      });
      console.log("✅ Depósito salvo no Firebase!");
    } catch (error) {
      handleFirebaseError(error);
    }

  } else {
    // --- LOCAL MODE ---
    console.log("💾 Salvando depósito no LocalStorage");
    const items = getLocalData(LOCAL_DEPOSITS_KEY);
    // Remove depósito anterior do mesmo mês
    const filteredItems = items.filter((item: Deposit) => item.monthKey !== monthKey);
    
    filteredItems.push({
      id: crypto.randomUUID(),
      date: data.date,
      amount: data.amount,
      monthKey,
      createdAt: Date.now()
    });
    
    setLocalData(LOCAL_DEPOSITS_KEY, filteredItems);
  }
};

export const getMonthSummary = async (monthKey: string): Promise<MonthSummary> => {
  let collections: Collection[] = [];
  let deposits: Deposit[] = [];

  if (isFirebaseEnabled && db) {
    try {
      // FIREBASE READ
      const colQ = query(collection(db, COLL_COLLECTIONS), where("monthKey", "==", monthKey));
      const depQ = query(collection(db, COLL_DEPOSITS), where("monthKey", "==", monthKey));

      const [colSnap, depSnap] = await Promise.all([getDocs(colQ), getDocs(depQ)]);

      collections = colSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Collection));
      deposits = depSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Deposit));
    } catch (error) {
      // Se for permissão, avisa. Se for apenas vazio inicial ou offline, tenta seguir.
      // Mas para getDocs, permission-denied quebra a app se não tratado.
      handleFirebaseError(error);
    }
  } else {
    // LOCAL READ
    const allCols = getLocalData(LOCAL_COLLECTIONS_KEY);
    const allDeps = getLocalData(LOCAL_DEPOSITS_KEY);
    
    collections = allCols.filter((c: Collection) => c.monthKey === monthKey);
    deposits = allDeps.filter((d: Deposit) => d.monthKey === monthKey);
  }

  const deposit = deposits.length > 0 ? deposits[0] : null;
  const totalCollected = collections.reduce((acc, curr) => acc + curr.amount, 0);
  const totalDeposited = deposit ? deposit.amount : 0;
  const difference = totalCollected - totalDeposited;

  let status: MonthSummary['status'] = 'Pendente';
  if (deposit) {
    if (Math.abs(difference) < 0.05) {
      status = 'Fechado';
    } else if (difference < 0) {
      status = 'Excedente';
    } else {
      status = 'Pendente';
    }
  }

  collections.sort((a, b) => a.date.localeCompare(b.date));

  return {
    monthKey,
    totalCollected,
    totalDeposited,
    difference,
    status,
    collections,
    deposit
  };
};

export const getAvailableMonths = async (): Promise<string[]> => {
  const keys = new Set<string>();

  if (isFirebaseEnabled && db) {
    try {
      // FIREBASE FETCH
      const colSnap = await getDocs(collection(db, COLL_COLLECTIONS));
      const depSnap = await getDocs(collection(db, COLL_DEPOSITS));

      colSnap.forEach(doc => keys.add(doc.data().monthKey));
      depSnap.forEach(doc => keys.add(doc.data().monthKey));
    } catch (error) {
      handleFirebaseError(error);
    }
  } else {
    // LOCAL FETCH
    const allCols = getLocalData(LOCAL_COLLECTIONS_KEY);
    const allDeps = getLocalData(LOCAL_DEPOSITS_KEY);
    
    allCols.forEach((c: Collection) => keys.add(c.monthKey));
    allDeps.forEach((d: Deposit) => keys.add(d.monthKey));
  }
  
  // Ensure current month exists
  const now = new Date();
  const currentKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  keys.add(currentKey);

  return Array.from(keys).sort().reverse();
};