import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { addDeposit } from '../services/storageService';
import { getTodayDateString } from '../utils/format';
import { CheckCircle } from 'lucide-react';

const DepositPage: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    date: getTodayDateString(),
    amount: ''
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

      await addDeposit({
        date: formData.date,
        amount: amount
      });

      alert('Depósito mensal registrado com sucesso!');
      navigate('/');
    } catch (error) {
      console.error(error);
      alert('Erro ao salvar depósito.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fade-in">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-800">Registrar Depósito</h2>
        <p className="text-slate-500">Fechamento do mês.</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <Input
          label="Data do depósito"
          type="date"
          value={formData.date}
          onChange={(e) => setFormData({ ...formData, date: e.target.value })}
          required
        />

        <Input
          label="Valor depositado (R$)"
          type="number"
          step="0.01"
          placeholder="0,00"
          value={formData.amount}
          onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
          required
          className="text-lg font-semibold text-green-600"
        />

        <div className="mt-8">
          <Button type="submit" isLoading={loading} className="bg-green-600 hover:bg-green-700 shadow-green-200">
            <CheckCircle className="w-5 h-5 mr-2" />
            Confirmar Depósito
          </Button>
        </div>
      </form>
    </div>
  );
};

export default DepositPage;