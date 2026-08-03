import React, { useState } from 'react';
import { Language, UserWallet, WalletTransaction, Booking, ParkingSpot } from '../types';
import {
  X,
  Wallet,
  ArrowUpRight,
  ArrowDownLeft,
  CheckCircle2,
  Clock,
  CreditCard,
  Building,
  Smartphone,
  ShieldCheck,
  PlusCircle,
  QrCode,
  Sparkles,
  Download,
  AlertCircle,
  RefreshCw,
  Receipt,
  ChevronRight,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface PaymentWalletModalProps {
  isOpen: boolean;
  mode: 'wallet_manage' | 'booking_checkout';
  language: Language;
  wallet: UserWallet;
  onClose: () => void;
  onLoadWallet: (amount: number, method: 'upi' | 'card' | 'netbanking') => Promise<void>;
  // Optional booking checkout props
  bookingTarget?: {
    spot: ParkingSpot;
    totalAmount: number;
    durationHours: number;
    vehicleNumber: string;
    vehicleType: string;
    startTime: string;
  };
  onConfirmBookingPayment?: (
    paymentMethod: 'wallet' | 'upi' | 'card' | 'cash',
    txnId: string
  ) => void;
}

export const PaymentWalletModal: React.FC<PaymentWalletModalProps> = ({
  isOpen,
  mode,
  language,
  wallet,
  onClose,
  onLoadWallet,
  bookingTarget,
  onConfirmBookingPayment,
}) => {
  if (!isOpen) return null;

  // Active sub-view tab for manage mode
  const [activeTab, setActiveTab] = useState<'load' | 'history'>('load');

  // Form states for loading wallet
  const [loadAmount, setLoadAmount] = useState<number>(200);
  const [selectedMethod, setSelectedMethod] = useState<'upi' | 'card' | 'netbanking'>('upi');
  const [upiApp, setUpiApp] = useState<'gpay' | 'phonepe' | 'paytm' | 'upi_id'>('gpay');
  const [customUpiId, setCustomUpiId] = useState('driver@upi');
  const [cardNumber, setCardNumber] = useState('4532 •••• •••• 8821');

  // Checkout payment source choice
  const [checkoutSource, setCheckoutSource] = useState<'wallet' | 'upi' | 'card' | 'cash'>('wallet');

  // Payment execution state
  const [isProcessing, setIsProcessing] = useState(false);
  const [lastReceipt, setLastReceipt] = useState<WalletTransaction | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Preset quick load amounts
  const presetAmounts = [100, 200, 500, 1000];

  // Handle Load Money Submission
  const handleLoadMoney = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loadAmount < 10) {
      setErrorMessage(
        language === 'hi' ? 'कम से कम ₹10 लोड करें' : 'Minimum amount to load is ₹10'
      );
      return;
    }

    setErrorMessage(null);
    setIsProcessing(true);

    // Simulate network delay & gateway validation
    setTimeout(async () => {
      try {
        await onLoadWallet(loadAmount, selectedMethod);

        const newTxn: WalletTransaction = {
          id: `txn-${Date.now()}`,
          type: 'credit',
          amount: loadAmount,
          description: `Wallet Load via ${selectedMethod.toUpperCase()}`,
          timestamp: new Date().toISOString(),
          paymentMethod: selectedMethod,
          status: 'success',
          referenceId: `TXN-PARK-${Math.floor(100000 + Math.random() * 900000)}`,
        };

        setLastReceipt(newTxn);
        setIsProcessing(false);

        // Confetti effect on load success
        confetti({
          particleCount: 60,
          spread: 50,
          origin: { y: 0.6 },
        });
      } catch (err) {
        setIsProcessing(false);
        setErrorMessage(
          language === 'hi'
            ? 'भुगतान विफल हुआ। कृपया दोबारा प्रयास करें।'
            : 'Payment failed. Please try again.'
        );
      }
    }, 1200);
  };

  // Handle Booking Checkout Payment
  const handleCheckoutPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingTarget) return;

    const price = bookingTarget.totalAmount;

    // Wallet balance check
    if (checkoutSource === 'wallet' && wallet.balance < price) {
      setErrorMessage(
        language === 'hi'
          ? `वॉलेट में अपर्याप्त बैलेंस (₹${wallet.balance})। कृपया लोड करें या दूसरा तरीका चुनें।`
          : `Insufficient Wallet Balance (₹${wallet.balance}). Load funds or choose another method.`
      );
      return;
    }

    setErrorMessage(null);
    setIsProcessing(true);

    setTimeout(() => {
      const generatedTxnId = `TXN-BK-${Math.floor(100000 + Math.random() * 900000)}`;

      const newTxn: WalletTransaction = {
        id: `txn-${Date.now()}`,
        type: checkoutSource === 'cash' ? 'credit' : 'debit',
        amount: price,
        description: `Booking Payment: ${bookingTarget.spot.title}`,
        timestamp: new Date().toISOString(),
        paymentMethod: checkoutSource === 'wallet' ? 'wallet_balance' : checkoutSource,
        status: 'success',
        referenceId: generatedTxnId,
        spotTitle: bookingTarget.spot.title,
      };

      setLastReceipt(newTxn);
      setIsProcessing(false);

      if (onConfirmBookingPayment) {
        onConfirmBookingPayment(checkoutSource, generatedTxnId);
      }

      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
      });
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div
        id="payment-wallet-modal"
        className="relative w-full max-w-lg bg-white border-4 border-slate-900 shadow-[12px_12px_0px_0px_rgba(15,23,42,1)] overflow-hidden my-auto flex flex-col text-slate-900"
      >
        {/* Header */}
        <div className="bg-slate-900 text-white p-4 sm:p-5 border-b-4 border-slate-900 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-400 text-slate-950 flex items-center justify-center font-black shadow-md border-2 border-slate-900">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-black uppercase tracking-tight">
                {mode === 'booking_checkout'
                  ? language === 'hi'
                    ? 'सुरक्षित भुगतान गेटवे'
                    : 'Secure Payment Checkout'
                  : language === 'hi'
                  ? 'ParkShare वॉलेट मैनेजमेंट'
                  : 'ParkShare Digital Wallet'}
              </h3>
              <p className="text-xs text-emerald-400 font-mono font-bold flex items-center space-x-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>256-Bit Bank Grade SSL Encrypted</span>
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Current Wallet Balance Banner */}
        <div className="bg-emerald-500 text-slate-950 p-4 border-b-4 border-slate-900 flex items-center justify-between">
          <div>
            <span className="text-xs font-black uppercase tracking-wider opacity-90 block">
              {language === 'hi' ? 'उपलब्ध वॉलेट बैलेंस' : 'Available Wallet Balance'}
            </span>
            <div className="text-2xl sm:text-3xl font-black font-mono">
              ₹{wallet.balance.toFixed(2)}
            </div>
          </div>

          <div className="bg-slate-950 text-white px-3 py-1.5 rounded-xl border-2 border-slate-900 text-xs font-mono font-bold flex items-center space-x-1.5 shadow-md">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span>Instant 1-Click Pay</span>
          </div>
        </div>

        {/* Modal Scrollable Content */}
        <div className="p-4 sm:p-5 space-y-4 max-h-[75vh] overflow-y-auto bg-slate-50">
          
          {/* SUCCESS RECEIPT SCREEN */}
          {lastReceipt ? (
            <div className="bg-white border-4 border-slate-900 p-5 shadow-[6px_6px_0px_0px_rgba(15,23,42,1)] space-y-4 text-center">
              <div className="w-14 h-14 bg-emerald-400 text-slate-950 rounded-full flex items-center justify-center mx-auto border-3 border-slate-900 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] animate-bounce">
                <CheckCircle2 className="w-8 h-8 stroke-[3]" />
              </div>

              <div>
                <span className="text-xs font-black uppercase text-emerald-700 bg-emerald-100 px-3 py-1 border border-slate-900">
                  {language === 'hi' ? 'सफल लेनदेन' : 'Transaction Successful!'}
                </span>
                <h4 className="text-2xl font-black font-mono text-slate-900 mt-2">
                  ₹{lastReceipt.amount.toFixed(2)}
                </h4>
                <p className="text-xs font-bold text-slate-600">{lastReceipt.description}</p>
              </div>

              {/* Receipt Summary Breakdown */}
              <div className="bg-slate-100 p-3.5 border-2 border-slate-900 text-left font-mono text-xs space-y-2">
                <div className="flex justify-between border-b border-slate-300 pb-1">
                  <span className="text-slate-500 font-sans">Txn Reference:</span>
                  <span className="font-bold text-slate-900">{lastReceipt.referenceId}</span>
                </div>
                <div className="flex justify-between border-b border-slate-300 pb-1">
                  <span className="text-slate-500 font-sans">Payment Mode:</span>
                  <span className="font-bold uppercase text-slate-900">{lastReceipt.paymentMethod}</span>
                </div>
                <div className="flex justify-between border-b border-slate-300 pb-1">
                  <span className="text-slate-500 font-sans">Date & Time:</span>
                  <span className="font-bold text-slate-800">
                    {new Date(lastReceipt.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <div className="flex justify-between pt-1 font-bold text-emerald-700">
                  <span className="font-sans">New Wallet Balance:</span>
                  <span>₹{wallet.balance.toFixed(2)}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setLastReceipt(null);
                    if (mode === 'booking_checkout') onClose();
                  }}
                  className="flex-1 py-3 bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-xs uppercase border-2 border-slate-900 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]"
                >
                  {language === 'hi' ? 'जारी रखें / बंद करें' : 'Done & Continue'}
                </button>
              </div>
            </div>
          ) : isProcessing ? (
            /* PROCESSING SCREEN */
            <div className="py-12 text-center space-y-4">
              <RefreshCw className="w-12 h-12 text-emerald-500 animate-spin mx-auto stroke-[2.5]" />
              <div>
                <h4 className="text-base font-black uppercase text-slate-900">
                  {language === 'hi' ? 'भुगतान संसाधित हो रहा है...' : 'Processing Transaction...'}
                </h4>
                <p className="text-xs font-bold text-slate-500 mt-1">
                  {language === 'hi'
                    ? 'कृपया विंडो को बंद न करें (Securing Bank Connection)'
                    : 'Please do not close window. Connecting to NPCI Banking Portal'}
                </p>
              </div>
            </div>
          ) : mode === 'booking_checkout' && bookingTarget ? (
            /* BOOKING CHECKOUT FORM */
            <form onSubmit={handleCheckoutPayment} className="space-y-4">
              {/* Order Summary Box */}
              <div className="bg-amber-100 p-3.5 border-3 border-slate-900 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] space-y-1.5 text-xs">
                <div className="flex items-center justify-between border-b border-slate-900/40 pb-1.5">
                  <span className="font-black text-slate-900 uppercase">
                    {bookingTarget.spot.title}
                  </span>
                  <span className="font-mono font-bold text-slate-700">
                    {bookingTarget.durationHours} Hours
                  </span>
                </div>
                <div className="flex items-center justify-between font-bold">
                  <span className="text-slate-700">Vehicle: {bookingTarget.vehicleNumber}</span>
                  <span className="text-base font-black text-green-700 font-mono">
                    Total: ₹{bookingTarget.totalAmount}
                  </span>
                </div>
              </div>

              {/* Payment Method Options */}
              <div className="space-y-2">
                <label className="block text-xs font-black uppercase text-slate-900">
                  {language === 'hi' ? 'भुगतान का तरीका चुनें' : 'Select Payment Gateway Method'}
                </label>

                {/* Option 1: ParkShare Wallet */}
                <label
                  className={`flex items-center justify-between p-3 border-2 border-slate-900 cursor-pointer transition-all ${
                    checkoutSource === 'wallet'
                      ? 'bg-emerald-100 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] font-bold'
                      : 'bg-white hover:bg-slate-100'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <input
                      type="radio"
                      name="checkoutSource"
                      value="wallet"
                      checked={checkoutSource === 'wallet'}
                      onChange={() => setCheckoutSource('wallet')}
                      className="w-4 h-4 text-emerald-600 focus:ring-0"
                    />
                    <div>
                      <span className="text-xs font-black uppercase block text-slate-900">
                        💳 ParkShare Wallet
                      </span>
                      <span className="text-[11px] text-slate-600 font-mono">
                        Available Balance: ₹{wallet.balance}
                      </span>
                    </div>
                  </div>

                  {wallet.balance < bookingTarget.totalAmount && (
                    <span className="text-[10px] font-black uppercase bg-rose-200 text-rose-900 px-2 py-0.5 border border-slate-900">
                      Low Balance
                    </span>
                  )}
                </label>

                {/* Option 2: Direct UPI */}
                <label
                  className={`flex items-center justify-between p-3 border-2 border-slate-900 cursor-pointer transition-all ${
                    checkoutSource === 'upi'
                      ? 'bg-emerald-100 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] font-bold'
                      : 'bg-white hover:bg-slate-100'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <input
                      type="radio"
                      name="checkoutSource"
                      value="upi"
                      checked={checkoutSource === 'upi'}
                      onChange={() => setCheckoutSource('upi')}
                      className="w-4 h-4 text-emerald-600 focus:ring-0"
                    />
                    <div>
                      <span className="text-xs font-black uppercase block text-slate-900">
                        📱 Instant UPI (GPay / PhonePe / Paytm)
                      </span>
                      <span className="text-[11px] text-slate-600">
                        Zero Processing Fee • Instant Approval
                      </span>
                    </div>
                  </div>
                </label>

                {/* Option 3: Credit/Debit Card */}
                <label
                  className={`flex items-center justify-between p-3 border-2 border-slate-900 cursor-pointer transition-all ${
                    checkoutSource === 'card'
                      ? 'bg-emerald-100 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] font-bold'
                      : 'bg-white hover:bg-slate-100'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <input
                      type="radio"
                      name="checkoutSource"
                      value="card"
                      checked={checkoutSource === 'card'}
                      onChange={() => setCheckoutSource('card')}
                      className="w-4 h-4 text-emerald-600 focus:ring-0"
                    />
                    <div>
                      <span className="text-xs font-black uppercase block text-slate-900">
                        💳 Credit / Debit Card (Visa, RuPay, Mastercard)
                      </span>
                      <span className="text-[11px] text-slate-600 font-mono">
                        •••• •••• 8821
                      </span>
                    </div>
                  </div>
                </label>

                {/* Option 4: Pay at Spot Cash */}
                <label
                  className={`flex items-center justify-between p-3 border-2 border-slate-900 cursor-pointer transition-all ${
                    checkoutSource === 'cash'
                      ? 'bg-emerald-100 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] font-bold'
                      : 'bg-white hover:bg-slate-100'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <input
                      type="radio"
                      name="checkoutSource"
                      value="cash"
                      checked={checkoutSource === 'cash'}
                      onChange={() => setCheckoutSource('cash')}
                      className="w-4 h-4 text-emerald-600 focus:ring-0"
                    />
                    <div>
                      <span className="text-xs font-black uppercase block text-slate-900">
                        💵 Pay Cash at Spot to Host
                      </span>
                      <span className="text-[11px] text-slate-600">
                        Pay upon vehicle entry
                      </span>
                    </div>
                  </div>
                </label>
              </div>

              {/* Low Balance Warning & Recharge Link */}
              {checkoutSource === 'wallet' && wallet.balance < bookingTarget.totalAmount && (
                <div className="p-3 bg-amber-100 border-2 border-slate-900 text-xs font-bold text-amber-900 flex items-center justify-between">
                  <span>Insufficient balance for 1-click pay.</span>
                  <button
                    type="button"
                    onClick={() => {
                      setLoadAmount(Math.max(100, bookingTarget.totalAmount - wallet.balance));
                      setActiveTab('load');
                      // Switch to wallet manage mode view temporarily
                    }}
                    className="px-2.5 py-1 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black border border-slate-900 text-[11px] uppercase shadow-sm"
                  >
                    + Add ₹{bookingTarget.totalAmount - wallet.balance}
                  </button>
                </div>
              )}

              {errorMessage && (
                <div className="p-3 bg-rose-100 border-2 border-slate-900 text-xs font-bold text-rose-900 flex items-center space-x-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3.5 bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-sm uppercase border-3 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] transition-all flex items-center justify-center space-x-2 active:translate-x-[2px] active:translate-y-[2px]"
              >
                <CheckCircle2 className="w-5 h-5" />
                <span>
                  {language === 'hi'
                    ? `₹${bookingTarget.totalAmount} का भुगतान करें व टिकट पाएं`
                    : `Pay ₹${bookingTarget.totalAmount} & Confirm Reservation`}
                </span>
              </button>
            </form>
          ) : (
            /* WALLET MANAGE MODE */
            <div className="space-y-4">
              {/* Tabs: Load Money vs History */}
              <div className="flex border-b-2 border-slate-900">
                <button
                  type="button"
                  onClick={() => setActiveTab('load')}
                  className={`flex-1 py-2 text-xs font-black uppercase border-b-4 transition-all ${
                    activeTab === 'load'
                      ? 'border-emerald-500 text-slate-900 bg-white'
                      : 'border-transparent text-slate-500 hover:text-slate-900'
                  }`}
                >
                  ➕ {language === 'hi' ? 'पैसे जोड़ें (Load Wallet)' : 'Load Money'}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('history')}
                  className={`flex-1 py-2 text-xs font-black uppercase border-b-4 transition-all ${
                    activeTab === 'history'
                      ? 'border-emerald-500 text-slate-900 bg-white'
                      : 'border-transparent text-slate-500 hover:text-slate-900'
                  }`}
                >
                  📋 {language === 'hi' ? 'लेनदेन का इतिहास' : 'Txn History'}
                </button>
              </div>

              {activeTab === 'load' ? (
                <form onSubmit={handleLoadMoney} className="space-y-4">
                  {/* Select Preset Amount */}
                  <div>
                    <label className="block text-xs font-black uppercase text-slate-900 mb-1.5">
                      {language === 'hi' ? 'राशि दर्ज करें (Amount)' : 'Select Amount to Load'}
                    </label>
                    <div className="grid grid-cols-4 gap-2 mb-2">
                      {presetAmounts.map((amt) => (
                        <button
                          key={amt}
                          type="button"
                          onClick={() => setLoadAmount(amt)}
                          className={`py-2 text-xs font-black border-2 border-slate-900 transition-all ${
                            loadAmount === amt
                              ? 'bg-yellow-400 text-slate-950 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]'
                              : 'bg-white text-slate-800 shadow-[1px_1px_0px_0px_rgba(15,23,42,1)] hover:bg-slate-100'
                          }`}
                        >
                          +₹{amt}
                        </button>
                      ))}
                    </div>

                    <input
                      type="number"
                      value={loadAmount}
                      onChange={(e) => setLoadAmount(Number(e.target.value))}
                      placeholder="Enter custom amount"
                      min={10}
                      className="w-full px-3 py-2 bg-white border-2 border-slate-900 text-slate-900 font-mono font-bold text-sm shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] focus:outline-none"
                    />
                  </div>

                  {/* Payment Method Selector */}
                  <div className="space-y-2">
                    <label className="block text-xs font-black uppercase text-slate-900">
                      {language === 'hi' ? 'भुगतान स्रोत (Payment Source)' : 'Choose Payment Source'}
                    </label>

                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedMethod('upi')}
                        className={`p-2.5 text-center border-2 border-slate-900 text-xs font-black transition-all ${
                          selectedMethod === 'upi'
                            ? 'bg-emerald-300 text-slate-950 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]'
                            : 'bg-white text-slate-700'
                        }`}
                      >
                        📱 UPI Apps
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedMethod('card')}
                        className={`p-2.5 text-center border-2 border-slate-900 text-xs font-black transition-all ${
                          selectedMethod === 'card'
                            ? 'bg-emerald-300 text-slate-950 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]'
                            : 'bg-white text-slate-700'
                        }`}
                      >
                        💳 Debit/Credit
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedMethod('netbanking')}
                        className={`p-2.5 text-center border-2 border-slate-900 text-xs font-black transition-all ${
                          selectedMethod === 'netbanking'
                            ? 'bg-emerald-300 text-slate-950 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)]'
                            : 'bg-white text-slate-700'
                        }`}
                      >
                        🏦 Net Banking
                      </button>
                    </div>
                  </div>

                  {/* Dynamic inputs based on method */}
                  {selectedMethod === 'upi' && (
                    <div className="bg-white p-3 border-2 border-slate-900 space-y-2 text-xs">
                      <span className="font-bold text-slate-800 block">Select UPI Provider:</span>
                      <div className="flex flex-wrap gap-2">
                        {['GPay', 'PhonePe', 'Paytm', 'BHIM UPI'].map((app) => (
                          <span
                            key={app}
                            className="px-2.5 py-1 bg-slate-100 border border-slate-900 font-bold text-slate-900"
                          >
                            ✅ {app}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {selectedMethod === 'card' && (
                    <div className="bg-white p-3 border-2 border-slate-900 space-y-2 text-xs">
                      <div>
                        <label className="block font-bold text-slate-700 mb-1">Card Number</label>
                        <input
                          type="text"
                          value={cardNumber}
                          onChange={(e) => setCardNumber(e.target.value)}
                          className="w-full p-2 border border-slate-900 font-mono text-xs font-bold"
                        />
                      </div>
                    </div>
                  )}

                  {errorMessage && (
                    <div className="p-3 bg-rose-100 border-2 border-slate-900 text-xs font-bold text-rose-900 flex items-center space-x-2">
                      <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                      <span>{errorMessage}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full py-3 bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-xs uppercase border-2 border-slate-900 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] transition-all active:translate-x-[1px] active:translate-y-[1px]"
                  >
                    + Load ₹{loadAmount} Into Wallet
                  </button>
                </form>
              ) : (
                /* TRANSACTION HISTORY TAB */
                <div className="space-y-2">
                  <h4 className="text-xs font-black uppercase text-slate-700 tracking-wider">
                    Recent Wallet Transactions
                  </h4>

                  {wallet.transactions.length === 0 ? (
                    <p className="text-xs font-bold italic text-slate-500 bg-white p-4 border-2 border-slate-900 text-center">
                      No transaction history yet.
                    </p>
                  ) : (
                    <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                      {wallet.transactions.map((txn) => (
                        <div
                          key={txn.id}
                          className="bg-white p-3 border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] text-xs flex items-center justify-between"
                        >
                          <div className="flex items-center space-x-2.5">
                            <div
                              className={`w-8 h-8 rounded-lg border border-slate-900 flex items-center justify-center font-bold shrink-0 ${
                                txn.type === 'credit'
                                  ? 'bg-emerald-200 text-emerald-950'
                                  : 'bg-rose-200 text-rose-950'
                              }`}
                            >
                              {txn.type === 'credit' ? (
                                <ArrowDownLeft className="w-4 h-4" />
                              ) : (
                                <ArrowUpRight className="w-4 h-4" />
                              )}
                            </div>

                            <div>
                              <span className="font-extrabold text-slate-900 block truncate max-w-[200px]">
                                {txn.description}
                              </span>
                              <span className="text-[10px] text-slate-500 font-mono block">
                                {new Date(txn.timestamp).toLocaleString()} • {txn.referenceId}
                              </span>
                            </div>
                          </div>

                          <div className="text-right">
                            <span
                              className={`font-black font-mono text-sm block ${
                                txn.type === 'credit' ? 'text-emerald-700' : 'text-rose-700'
                              }`}
                            >
                              {txn.type === 'credit' ? '+' : '-'}₹{txn.amount}
                            </span>
                            <span className="text-[9px] uppercase font-bold text-slate-600 bg-slate-100 border border-slate-400 px-1 py-0.5">
                              {txn.status}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
