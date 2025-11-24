import React, { useEffect, useState } from 'react';
import { getMonthSummary, getAvailableMonths } from '../services/storageService';
import { MonthSummary } from '../types';
import { getCurrentMonthKey, getMonthName, formatCurrency, formatDate } from '../utils/format';
import { AlertCircle, Calendar, CheckCircle2, ChevronLeft, ChevronRight, TrendingUp, Wallet } from 'lucide-react';

const ReportPage: React.FC = () => {
  const [currentMonthKey, setCurrentMonthKey] = useState(getCurrentMonthKey());
  const [data, setData] = useState<MonthSummary | null>(null);
  const [availableMonths, setAvailableMonths] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async (key: string) => {
    setLoading(true);
    try {
      const summary = await getMonthSummary(key);
      setData(summary);
      const months = await getAvailableMonths();
      setAvailableMonths(months);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(currentMonthKey);
  }, [currentMonthKey]);

  const handleMonthChange = (direction: 'prev' | 'next') => {
    const currentIndex = availableMonths.indexOf(currentMonthKey);
    if (direction === 'prev' && currentIndex < availableMonths.length - 1) {
      setCurrentMonthKey(availableMonths[currentIndex + 1]);
    } else if (direction === 'next' && currentIndex > 0) {
      setCurrentMonthKey(availableMonths[currentIndex - 1]);
    }
  };

  // Safe navigation checks
  const hasNext = availableMonths.indexOf(currentMonthKey) > 0;
  const hasPrev = availableMonths.indexOf(currentMonthKey) < availableMonths.length - 1;

  if (loading || !data) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const isClosed = data.status === 'Fechado';

  return (
    <div className="fade-in space-y-6">
      {/* Month Selector */}
      <div className="flex items-center justify-between bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
        <button 
          onClick={() => handleMonthChange('prev')} 
          disabled={!hasPrev}
          className={`p-2 rounded-lg transition-colors ${!hasPrev ? 'text-slate-300' : 'text-slate-600 hover:bg-slate-100'}`}
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        
        <div className="text-center">
          <h2 className="text-xl font-bold text-slate-800 capitalize">{getMonthName(currentMonthKey)}</h2>
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium mt-1 ${
            isClosed ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
          }`}>
            {isClosed ? '✔️ Mês Fechado' : '⏳ Em Aberto'}
          </span>
        </div>

        <button 
          onClick={() => handleMonthChange('next')}
          disabled={!hasNext}
          className={`p-2 rounded-lg transition-colors ${!hasNext ? 'text-slate-300' : 'text-slate-600 hover:bg-slate-100'}`}
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-5 rounded-2xl shadow-lg shadow-blue-200 text-white">
          <div className="flex items-center justify-between mb-3">
            <span className="text-blue-100 font-medium">Total Coletado</span>
            <Wallet className="w-5 h-5 text-blue-100 opacity-70" />
          </div>
          <p className="text-3xl font-bold">{formatCurrency(data.totalCollected)}</p>
          <p className="text-xs text-blue-100 mt-1 opacity-80">{data.collections.length} coletas registradas</p>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-3">
            <span className="text-slate-500 font-medium">Valor Depositado</span>
            <CheckCircle2 className="w-5 h-5 text-green-500" />
          </div>
          <p className="text-2xl font-bold text-slate-800">
            {data.totalDeposited > 0 ? formatCurrency(data.totalDeposited) : '-'}
          </p>
          {data.deposit && (
            <div className="mt-2 text-xs text-slate-400 flex items-center gap-1">
               <Calendar className="w-3 h-3" /> {formatDate(data.deposit.date)}
            </div>
          )}
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-3">
            <span className="text-slate-500 font-medium">Diferença</span>
            <TrendingUp className="w-5 h-5 text-slate-400" />
          </div>
          <p className={`text-2xl font-bold ${data.difference > 0 ? 'text-yellow-600' : 'text-slate-800'}`}>
             {formatCurrency(data.difference)}
          </p>
           <p className="text-xs text-slate-400 mt-1">
             {data.difference > 0 ? 'Falta depositar' : 'Caixa zerado'}
           </p>
        </div>
      </div>

      {/* Detailed List */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
          <h3 className="font-bold text-slate-800">Histórico de Coletas</h3>
          <span className="text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded-lg">
            Sextas-feiras
          </span>
        </div>
        
        {data.collections.length === 0 ? (
          <div className="p-8 text-center">
            <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-8 h-8 text-slate-300" />
            </div>
            <p className="text-slate-500 font-medium">Nenhuma coleta registrada este mês.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {data.collections.map((item) => (
              <div key={item.id} className="p-4 hover:bg-slate-50 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="mt-1 p-2 bg-blue-50 rounded-lg text-blue-600">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-800">{formatDate(item.date)}</p>
                    {item.note && <p className="text-sm text-slate-500 italic">"{item.note}"</p>}
                  </div>
                </div>
                <div className="text-right pl-11 sm:pl-0">
                  <span className="block font-bold text-blue-600">{formatCurrency(item.amount)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ReportPage;