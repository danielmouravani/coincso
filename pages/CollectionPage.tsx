import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Input, TextArea } from '../components/Input';
import { Button } from '../components/Button';
import { addCollection } from '../services/storageService';
import { getTodayDateString } from '../utils/format';
import { Save } from 'lucide-react';

const CollectionPage: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    date: getTodayDateString(),
    amount: '',
    note: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const amount = parseFloat(formData.amount.replace(',', '.'));
      if (isNaN(amount) || amount <= 0) {
        alert('Por favor, insira um valor válido.');
        setLoading(false);
        return;
      }

      await addCollection({
        date: formData.date,
        amount: amount,
        note: formData.note
      });

      // Simple success feedback
      alert('Coleta registrada com sucesso!');
      navigate('/');
    } catch (error) {
      console.error(error);
      alert('Erro ao salvar coleta.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fade-in">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-800">Registrar Coleta</h2>
        <p className="text-slate-500">Adicione as moedas retiradas da máquina.</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <Input
          label="Data da coleta"
          type="date"
          value={formData.date}
          onChange={(e) => setFormData({ ...formData, date: e.target.value })}
          required
        />

        <Input
          label="Valor retirado (R$)"
          type="number"
          step="0.01"
          placeholder="0,00"
          value={formData.amount}
          onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
          required
          className="text-lg font-semibold text-blue-600"
        />

        <TextArea
          label="Observação (Opcional)"
          placeholder="Ex: Máquina travou, muitas moedas de 50 centavos..."
          value={formData.note}
          onChange={(e) => setFormData({ ...formData, note: e.target.value })}
          rows={3}
        />

        <div className="mt-6">
          <Button type="submit" isLoading={loading}>
            <Save className="w-5 h-5 mr-2" />
            Salvar Coleta
          </Button>
        </div>
      </form>
    </div>
  );
};

export default CollectionPage;