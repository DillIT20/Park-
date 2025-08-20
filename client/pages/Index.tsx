import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Car, Clock, CreditCard, QrCode, MapPin, Phone, CheckCircle } from "lucide-react";

interface ParkingForm {
  spotNumber: string;
  licensePlate: string;
  phone: string;
  timeUnit: 'minutes' | 'hours';
  timeAmount: string;
}

interface PaymentStep {
  cost: number;
  paymentMethod: 'pix' | 'card' | null;
  isProcessing: boolean;
}

export default function Index() {
  const [step, setStep] = useState<'form' | 'payment' | 'success'>('form');
  const [formData, setFormData] = useState<ParkingForm>({
    spotNumber: '',
    licensePlate: '',
    phone: '',
    timeUnit: 'hours',
    timeAmount: ''
  });
  const [paymentData, setPaymentData] = useState<PaymentStep>({
    cost: 0,
    paymentMethod: null,
    isProcessing: false
  });

  // Pricing configuration
  const PRICE_PER_HOUR = 8.00;
  const PRICE_PER_MINUTE = 0.15;

  const formatLicensePlate = (value: string) => {
    // Brazilian license plate format: ABC-1234 or ABC1D23 (Mercosul)
    const alphanumeric = value.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
    
    if (alphanumeric.length <= 3) {
      return alphanumeric;
    } else if (alphanumeric.length <= 7) {
      // Old format: ABC-1234
      return `${alphanumeric.slice(0, 3)}-${alphanumeric.slice(3)}`;
    } else {
      // Limit to 7 characters for old format
      return `${alphanumeric.slice(0, 3)}-${alphanumeric.slice(3, 7)}`;
    }
  };

  const formatPhone = (value: string) => {
    const digits = value.replace(/\D/g, '');
    
    if (digits.length <= 2) {
      return `(${digits}`;
    } else if (digits.length <= 7) {
      return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    } else if (digits.length <= 11) {
      return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
    } else {
      return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7, 11)}`;
    }
  };

  const calculateCost = () => {
    const amount = parseFloat(formData.timeAmount);
    if (isNaN(amount)) return 0;
    
    if (formData.timeUnit === 'hours') {
      return amount * PRICE_PER_HOUR;
    } else {
      return amount * PRICE_PER_MINUTE;
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.spotNumber || !formData.licensePlate || !formData.phone || !formData.timeAmount) {
      alert('Por favor, preencha todos os campos');
      return;
    }

    const cost = calculateCost();
    setPaymentData({ cost, paymentMethod: null });
    setStep('payment');
  };

  const handlePayment = (method: 'pix' | 'card') => {
    setPaymentData(prev => ({ ...prev, paymentMethod: method, isProcessing: true }));
    // Simulate payment process
    setTimeout(() => {
      setStep('success');
    }, 2000);
  };

  const handleNewRegistration = () => {
    // Reset form
    setFormData({
      spotNumber: '',
      licensePlate: '',
      phone: '',
      timeUnit: 'hours',
      timeAmount: ''
    });
    setPaymentData({ cost: 0, paymentMethod: null, isProcessing: false });
    setStep('form');
  };

  const handleInputChange = (field: keyof ParkingForm, value: string) => {
    if (field === 'licensePlate') {
      setFormData(prev => ({ ...prev, [field]: formatLicensePlate(value) }));
    } else if (field === 'phone') {
      setFormData(prev => ({ ...prev, [field]: formatPhone(value) }));
    } else if (field === 'spotNumber') {
      // Only allow numbers
      const numericValue = value.replace(/\D/g, '');
      setFormData(prev => ({ ...prev, [field]: numericValue }));
    } else if (field === 'timeAmount') {
      // Only allow numbers and decimal point
      const numericValue = value.replace(/[^0-9.]/g, '');
      setFormData(prev => ({ ...prev, [field]: numericValue }));
    } else {
      setFormData(prev => ({ ...prev, [field]: value }));
    }
  };

  if (step === 'success') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md shadow-xl border-0 bg-white/90 backdrop-blur-sm">
          <CardHeader className="text-center space-y-4">
            <div className="mx-auto w-20 h-20 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center">
              <CheckCircle className="w-12 h-12 text-white" />
            </div>
            <CardTitle className="text-2xl font-bold text-gray-800">
              ✅ Registro feito com sucesso!
            </CardTitle>
            <div className="space-y-2 text-center">
              <p className="text-gray-600">Vaga <span className="font-semibold">#{formData.spotNumber}</span> reservada</p>
              <p className="text-gray-600">Veículo: <span className="font-semibold">{formData.licensePlate}</span></p>
              <p className="text-gray-600">
                Tempo: <span className="font-semibold">{formData.timeAmount} {formData.timeUnit === 'hours' ? 'hora(s)' : 'minuto(s)'}</span>
              </p>
              <p className="text-gray-600">
                Valor pago: <span className="font-semibold">R$ {paymentData.cost.toFixed(2)}</span>
              </p>
            </div>
          </CardHeader>
          <CardContent>
            <Button
              onClick={handleNewRegistration}
              className="w-full h-14 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold rounded-xl shadow-lg transition-all duration-200 transform hover:scale-[1.02]"
            >
              Novo Registro
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (step === 'payment') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md shadow-xl border-0 bg-white/90 backdrop-blur-sm">
          <CardHeader className="text-center space-y-4">
            <div className="mx-auto w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
              <CreditCard className="w-8 h-8 text-white" />
            </div>
            <CardTitle className="text-2xl font-bold text-gray-800">
              Finalizar Pagamento
            </CardTitle>
            <div className="space-y-2">
              <p className="text-sm text-gray-600">Vaga: <span className="font-semibold">#{formData.spotNumber}</span></p>
              <p className="text-sm text-gray-600">Veículo: <span className="font-semibold">{formData.licensePlate}</span></p>
              <p className="text-sm text-gray-600">
                Tempo: <span className="font-semibold">{formData.timeAmount} {formData.timeUnit === 'hours' ? 'hora(s)' : 'minuto(s)'}</span>
              </p>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="text-center">
              <p className="text-3xl font-bold text-gray-800">
                R$ {paymentData.cost.toFixed(2)}
              </p>
              <p className="text-sm text-gray-500">Valor total</p>
            </div>
            
            <div className="space-y-3">
              <Button
                onClick={() => handlePayment('pix')}
                className="w-full h-14 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-semibold rounded-xl shadow-lg transition-all duration-200 transform hover:scale-[1.02]"
                disabled={paymentData.isProcessing}
              >
                <QrCode className="w-5 h-5 mr-2" />
                {paymentData.paymentMethod === 'pix' && paymentData.isProcessing ? 'Processando...' : 'Pagar com PIX'}
              </Button>

              <Button
                onClick={() => handlePayment('card')}
                className="w-full h-14 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-semibold rounded-xl shadow-lg transition-all duration-200 transform hover:scale-[1.02]"
                disabled={paymentData.isProcessing}
              >
                <CreditCard className="w-5 h-5 mr-2" />
                {paymentData.paymentMethod === 'card' && paymentData.isProcessing ? 'Processando...' : 'Pagar com Cartão'}
              </Button>
            </div>

            <Button
              onClick={() => setStep('form')}
              variant="outline"
              className="w-full"
              disabled={paymentData.isProcessing}
            >
              Voltar
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-xl border-0 bg-white/90 backdrop-blur-sm">
        <CardHeader className="text-center space-y-4">
          <div className="mx-auto w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
            <Car className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="text-2xl font-bold text-gray-800">
            Registro de Estacionamento
          </CardTitle>
          <p className="text-gray-600 text-sm">
            Preencha os dados para registrar seu veículo
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleFormSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="spot" className="flex items-center gap-2 font-medium text-gray-700">
                <MapPin className="w-4 h-4" />
                Número da Vaga
              </Label>
              <Input
                id="spot"
                placeholder="Ex: 123"
                value={formData.spotNumber}
                onChange={(e) => handleInputChange('spotNumber', e.target.value)}
                className="h-12 rounded-xl border-gray-200 focus:border-blue-500 focus:ring-blue-500"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="plate" className="flex items-center gap-2 font-medium text-gray-700">
                <Car className="w-4 h-4" />
                Placa do Veículo
              </Label>
              <Input
                id="plate"
                placeholder="ABC-1234"
                value={formData.licensePlate}
                onChange={(e) => handleInputChange('licensePlate', e.target.value)}
                className="h-12 rounded-xl border-gray-200 focus:border-blue-500 focus:ring-blue-500"
                maxLength={8}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone" className="flex items-center gap-2 font-medium text-gray-700">
                <Phone className="w-4 h-4" />
                Telefone
              </Label>
              <Input
                id="phone"
                placeholder="(11) 99999-9999"
                value={formData.phone}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                className="h-12 rounded-xl border-gray-200 focus:border-blue-500 focus:ring-blue-500"
                maxLength={15}
              />
            </div>

            <div className="space-y-2">
              <Label className="flex items-center gap-2 font-medium text-gray-700">
                <Clock className="w-4 h-4" />
                Tempo de Permanência
              </Label>
              <div className="flex gap-2">
                <Input
                  placeholder="Quantidade"
                  value={formData.timeAmount}
                  onChange={(e) => handleInputChange('timeAmount', e.target.value)}
                  className="h-12 rounded-xl border-gray-200 focus:border-blue-500 focus:ring-blue-500"
                />
                <Select value={formData.timeUnit} onValueChange={(value: 'minutes' | 'hours') => handleInputChange('timeUnit', value)}>
                  <SelectTrigger className="h-12 w-32 rounded-xl border-gray-200">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="minutes">Minutos</SelectItem>
                    <SelectItem value="hours">Horas</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <p className="text-xs text-gray-500">
                Preço: R$ {PRICE_PER_HOUR.toFixed(2)}/hora ou R$ {PRICE_PER_MINUTE.toFixed(2)}/minuto
              </p>
            </div>

            <Button
              type="submit"
              className="w-full h-14 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold rounded-xl shadow-lg transition-all duration-200 transform hover:scale-[1.02]"
            >
              Calcular e Registrar
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
