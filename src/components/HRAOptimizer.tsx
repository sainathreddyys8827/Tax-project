import React, { useState, useEffect, useCallback } from "react";
import { Calculator, Info, Home, CheckCircle2, AlertCircle, Zap } from "lucide-react";
import { calculateHRAExemption, HRACalculationResult } from "@/lib/taxCalculations";

interface HRAOptimizerProps {
  initialBasic?: number;
  initialHra?: number;
  initialRent?: number;
  initialIsMetro?: boolean;
  onUpdate?: (result: HRACalculationResult) => void;
}

export function HRAOptimizer({
  initialBasic = 600000,
  initialHra = 240000,
  initialRent = 180000,
  initialIsMetro = true,
  onUpdate,
}: HRAOptimizerProps) {
  // String states for seamless typing and bidirectional sync
  const [monthlySalary, setMonthlySalary] = useState<string>("");
  const [annualSalary, setAnnualSalary] = useState<string>("");

  const [monthlyBasic, setMonthlyBasic] = useState<string>(
    initialBasic ? String(Math.round(initialBasic / 12)) : ""
  );
  const [annualBasic, setAnnualBasic] = useState<string>(
    initialBasic ? String(initialBasic) : ""
  );

  const [monthlyHra, setMonthlyHra] = useState<string>(
    initialHra ? String(Math.round(initialHra / 12)) : ""
  );
  const [annualHra, setAnnualHra] = useState<string>(
    initialHra ? String(initialHra) : ""
  );

  const [monthlyRent, setMonthlyRent] = useState<string>(
    initialRent ? String(Math.round(initialRent / 12)) : ""
  );
  const [annualRent, setAnnualRent] = useState<string>(
    initialRent ? String(initialRent) : ""
  );

  const [isMetro, setIsMetro] = useState<boolean>(initialIsMetro);
  const [result, setResult] = useState<HRACalculationResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>("");

  // Sync when initial props change
  useEffect(() => {
    if (initialBasic) {
      setAnnualBasic(String(initialBasic));
      setMonthlyBasic(String(Math.round(initialBasic / 12)));
    }
    if (initialHra) {
      setAnnualHra(String(initialHra));
      setMonthlyHra(String(Math.round(initialHra / 12)));
    }
    if (initialRent) {
      setAnnualRent(String(initialRent));
      setMonthlyRent(String(Math.round(initialRent / 12)));
    }
    setIsMetro(initialIsMetro);
  }, [initialBasic, initialHra, initialRent, initialIsMetro]);

  // ── Live calculation: recalculate whenever any input changes ──────────────
  const runCalculation = useCallback(
    (basic: string, hra: string, rent: string, metro: boolean) => {
      const basicNum = parseFloat(basic);
      const hraNum = parseFloat(hra);
      const rentNum = parseFloat(rent);

      if (!isNaN(basicNum) && basicNum > 0 && !isNaN(hraNum) && hraNum >= 0 && !isNaN(rentNum) && rentNum >= 0) {
        setErrorMessage("");
        const res = calculateHRAExemption(basicNum, hraNum, rentNum, metro);
        setResult(res);
        if (onUpdate) onUpdate(res);
      } else if (basic || hra || rent) {
        // Some fields filled but incomplete — keep last valid result visible
      }
    },
    [onUpdate]
  );

  useEffect(() => {
    runCalculation(annualBasic, annualHra, annualRent, isMetro);
  }, [annualBasic, annualHra, annualRent, isMetro, runCalculation]);

  // ── Gross salary: sync monthly↔annual + auto-populate Basic/HRA/Rent ──────
  const handleMonthlySalaryChange = (val: string) => {
    setMonthlySalary(val);
    const num = parseFloat(val);
    if (!isNaN(num) && num > 0) {
      const annual = Math.round(num * 12);
      setAnnualSalary(String(annual));
      autoPopulateFromGross(annual);
    } else if (val === "") {
      setAnnualSalary("");
    }
  };

  const handleAnnualSalaryChange = (val: string) => {
    setAnnualSalary(val);
    const num = parseFloat(val);
    if (!isNaN(num) && num > 0) {
      setMonthlySalary(String(Math.round(num / 12)));
      autoPopulateFromGross(num);
    } else if (val === "") {
      setMonthlySalary("");
    }
  };

  // Auto-populate Basic (50%), HRA (20%), Rent (18%) from gross if fields are empty
  const autoPopulateFromGross = (grossAnnual: number) => {
    if (!annualBasic) {
      const basic = Math.round(grossAnnual * 0.5);
      setAnnualBasic(String(basic));
      setMonthlyBasic(String(Math.round(basic / 12)));
    }
    if (!annualHra) {
      const hra = Math.round(grossAnnual * 0.2);
      setAnnualHra(String(hra));
      setMonthlyHra(String(Math.round(hra / 12)));
    }
    if (!annualRent) {
      const rent = Math.round(grossAnnual * 0.18);
      setAnnualRent(String(rent));
      setMonthlyRent(String(Math.round(rent / 12)));
    }
  };

  // Synchronizers without infinite loops
  const handleMonthlyBasicChange = (val: string) => {
    setMonthlyBasic(val);
    const num = parseFloat(val);
    if (!isNaN(num) && num >= 0) {
      setAnnualBasic(String(Math.round(num * 12)));
      setErrorMessage("");
    } else if (val === "") {
      setAnnualBasic("");
    }
  };

  const handleAnnualBasicChange = (val: string) => {
    setAnnualBasic(val);
    const num = parseFloat(val);
    if (!isNaN(num) && num >= 0) {
      setMonthlyBasic(String(Math.round(num / 12)));
      setErrorMessage("");
    } else if (val === "") {
      setMonthlyBasic("");
    }
  };

  const handleMonthlyHraChange = (val: string) => {
    setMonthlyHra(val);
    const num = parseFloat(val);
    if (!isNaN(num) && num >= 0) {
      setAnnualHra(String(Math.round(num * 12)));
      setErrorMessage("");
    } else if (val === "") {
      setAnnualHra("");
    }
  };

  const handleAnnualHraChange = (val: string) => {
    setAnnualHra(val);
    const num = parseFloat(val);
    if (!isNaN(num) && num >= 0) {
      setMonthlyHra(String(Math.round(num / 12)));
      setErrorMessage("");
    } else if (val === "") {
      setMonthlyHra("");
    }
  };

  const handleMonthlyRentChange = (val: string) => {
    setMonthlyRent(val);
    const num = parseFloat(val);
    if (!isNaN(num) && num >= 0) {
      setAnnualRent(String(Math.round(num * 12)));
      setErrorMessage("");
    } else if (val === "") {
      setAnnualRent("");
    }
  };

  const handleAnnualRentChange = (val: string) => {
    setAnnualRent(val);
    const num = parseFloat(val);
    if (!isNaN(num) && num >= 0) {
      setMonthlyRent(String(Math.round(num / 12)));
      setErrorMessage("");
    } else if (val === "") {
      setMonthlyRent("");
    }
  };

  // Run initial calculation once on mount
  useEffect(() => {
    if (initialBasic > 0 && initialHra > 0) {
      const res = calculateHRAExemption(initialBasic, initialHra, initialRent, initialIsMetro);
      setResult(res);
      if (onUpdate) onUpdate(res);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="bg-card border border-border/60 p-6 rounded-xl shadow-lg glass-morphism">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-lg bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center">
          <Home className="w-5 h-5 text-emerald-400" />
        </div>
        <div className="flex-1">
          <h3 className="font-display font-semibold text-lg text-foreground tracking-tight flex items-center gap-2">
            Smart HRA Optimizer
            <span className="text-[10px] font-mono bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/30">
              Section 10(13A)
            </span>
            <span className="text-[10px] font-mono bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded border border-blue-500/30 flex items-center gap-1">
              <Zap className="w-2.5 h-2.5" /> Live
            </span>
          </h3>
          <p className="text-xs text-muted-foreground font-mono">
            Results update instantly as you type · Enter Gross Salary to auto-fill fields
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Input Form */}
        <div className="space-y-4">
          {/* Gross / Total Salary */}
          <div className="rounded-lg border border-emerald-500/30 p-3 bg-emerald-500/5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-wider">
                0. Gross / Total Salary
              </span>
              <span className="text-[10px] font-mono text-emerald-400/70">Auto-fills Basic & HRA if empty</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-mono text-muted-foreground mb-1 block">
                  Monthly Salary (₹)
                </label>
                <div className="relative">
                  <span className="absolute left-2.5 top-2 text-xs text-muted-foreground font-mono">₹</span>
                  <input
                    type="number"
                    min="0"
                    value={monthlySalary}
                    onChange={(e) => handleMonthlySalaryChange(e.target.value)}
                    placeholder="e.g. 100000"
                    className="w-full bg-background/80 border border-emerald-500/30 rounded-lg pl-6 pr-2 py-1.5 text-xs font-mono text-foreground focus:outline-none focus:border-emerald-500/60"
                  />
                </div>
              </div>
              <div>
                <label className="text-[11px] font-mono text-muted-foreground mb-1 block">
                  Annual Salary (₹)
                </label>
                <div className="relative">
                  <span className="absolute left-2.5 top-2 text-xs text-muted-foreground font-mono">₹</span>
                  <input
                    type="number"
                    min="0"
                    value={annualSalary}
                    onChange={(e) => handleAnnualSalaryChange(e.target.value)}
                    placeholder="e.g. 1200000"
                    className="w-full bg-background/80 border border-emerald-500/30 rounded-lg pl-6 pr-2 py-1.5 text-xs font-mono text-foreground focus:outline-none focus:border-emerald-500/60 font-semibold"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Basic Salary */}
          <div className="rounded-lg border border-border/40 p-3 bg-muted/20 space-y-2">
            <span className="text-xs font-mono font-bold text-foreground uppercase tracking-wider block">
              1. Basic Salary
            </span>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-mono text-muted-foreground mb-1 block">
                  Monthly Basic (₹)
                </label>
                <div className="relative">
                  <span className="absolute left-2.5 top-2 text-xs text-muted-foreground font-mono">₹</span>
                  <input
                    type="number"
                    min="0"
                    value={monthlyBasic}
                    onChange={(e) => handleMonthlyBasicChange(e.target.value)}
                    placeholder="e.g. 50000"
                    className="w-full bg-background/80 border border-border/60 rounded-lg pl-6 pr-2 py-1.5 text-xs font-mono text-foreground focus:outline-none focus:border-emerald-500/60"
                  />
                </div>
              </div>
              <div>
                <label className="text-[11px] font-mono text-muted-foreground mb-1 block">
                  Annual Basic (₹)
                </label>
                <div className="relative">
                  <span className="absolute left-2.5 top-2 text-xs text-muted-foreground font-mono">₹</span>
                  <input
                    type="number"
                    min="0"
                    value={annualBasic}
                    onChange={(e) => handleAnnualBasicChange(e.target.value)}
                    placeholder="e.g. 600000"
                    className="w-full bg-background/80 border border-border/60 rounded-lg pl-6 pr-2 py-1.5 text-xs font-mono text-foreground focus:outline-none focus:border-emerald-500/60 font-semibold"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* HRA Received */}
          <div className="rounded-lg border border-border/40 p-3 bg-muted/20 space-y-2">
            <span className="text-xs font-mono font-bold text-foreground uppercase tracking-wider block">
              2. HRA Received
            </span>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-mono text-muted-foreground mb-1 block">
                  Monthly HRA (₹)
                </label>
                <div className="relative">
                  <span className="absolute left-2.5 top-2 text-xs text-muted-foreground font-mono">₹</span>
                  <input
                    type="number"
                    min="0"
                    value={monthlyHra}
                    onChange={(e) => handleMonthlyHraChange(e.target.value)}
                    placeholder="e.g. 20000"
                    className="w-full bg-background/80 border border-border/60 rounded-lg pl-6 pr-2 py-1.5 text-xs font-mono text-foreground focus:outline-none focus:border-emerald-500/60"
                  />
                </div>
              </div>
              <div>
                <label className="text-[11px] font-mono text-muted-foreground mb-1 block">
                  Annual HRA (₹)
                </label>
                <div className="relative">
                  <span className="absolute left-2.5 top-2 text-xs text-muted-foreground font-mono">₹</span>
                  <input
                    type="number"
                    min="0"
                    value={annualHra}
                    onChange={(e) => handleAnnualHraChange(e.target.value)}
                    placeholder="e.g. 240000"
                    className="w-full bg-background/80 border border-border/60 rounded-lg pl-6 pr-2 py-1.5 text-xs font-mono text-foreground focus:outline-none focus:border-emerald-500/60 font-semibold"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Rent Paid */}
          <div className="rounded-lg border border-border/40 p-3 bg-muted/20 space-y-2">
            <span className="text-xs font-mono font-bold text-foreground uppercase tracking-wider block">
              3. Rent Paid
            </span>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-mono text-muted-foreground mb-1 block">
                  Monthly Rent (₹)
                </label>
                <div className="relative">
                  <span className="absolute left-2.5 top-2 text-xs text-muted-foreground font-mono">₹</span>
                  <input
                    type="number"
                    min="0"
                    value={monthlyRent}
                    onChange={(e) => handleMonthlyRentChange(e.target.value)}
                    placeholder="e.g. 15000"
                    className="w-full bg-background/80 border border-border/60 rounded-lg pl-6 pr-2 py-1.5 text-xs font-mono text-foreground focus:outline-none focus:border-emerald-500/60"
                  />
                </div>
              </div>
              <div>
                <label className="text-[11px] font-mono text-muted-foreground mb-1 block">
                  Annual Rent (₹)
                </label>
                <div className="relative">
                  <span className="absolute left-2.5 top-2 text-xs text-muted-foreground font-mono">₹</span>
                  <input
                    type="number"
                    min="0"
                    value={annualRent}
                    onChange={(e) => handleAnnualRentChange(e.target.value)}
                    placeholder="e.g. 180000"
                    className="w-full bg-background/80 border border-border/60 rounded-lg pl-6 pr-2 py-1.5 text-xs font-mono text-foreground focus:outline-none focus:border-emerald-500/60 font-semibold"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* City Tier Selection */}
          <div>
            <label className="text-xs font-mono font-bold text-muted-foreground mb-2 block uppercase tracking-wider">
              City Classification
            </label>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setIsMetro(true);
                  const basicNum = parseFloat(annualBasic);
                  const hraNum = parseFloat(annualHra);
                  const rentNum = parseFloat(annualRent);
                  if (!isNaN(basicNum) && basicNum > 0 && !isNaN(hraNum) && !isNaN(rentNum)) {
                    const res = calculateHRAExemption(basicNum, hraNum, rentNum, true);
                    setResult(res);
                    if (onUpdate) onUpdate(res);
                  }
                }}
                className={`flex-1 py-2 text-xs font-mono rounded-lg font-bold transition-all ${
                  isMetro
                    ? "bg-emerald-500 text-black shadow-md shadow-emerald-500/20"
                    : "bg-muted/40 text-foreground hover:bg-muted border border-border/50"
                }`}
              >
                Metro City (50%)
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsMetro(false);
                  const basicNum = parseFloat(annualBasic);
                  const hraNum = parseFloat(annualHra);
                  const rentNum = parseFloat(annualRent);
                  if (!isNaN(basicNum) && basicNum > 0 && !isNaN(hraNum) && !isNaN(rentNum)) {
                    const res = calculateHRAExemption(basicNum, hraNum, rentNum, false);
                    setResult(res);
                    if (onUpdate) onUpdate(res);
                  }
                }}
                className={`flex-1 py-2 text-xs font-mono rounded-lg font-bold transition-all ${
                  !isMetro
                    ? "bg-emerald-500 text-black shadow-md shadow-emerald-500/20"
                    : "bg-muted/40 text-foreground hover:bg-muted border border-border/50"
                }`}
              >
                Non-Metro City (40%)
              </button>
            </div>
          </div>

          {errorMessage && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-mono">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}
        </div>

        {/* Results Panel */}
        <div className="bg-muted/20 rounded-xl p-5 border border-border/50 flex flex-col justify-center">
          {!result ? (
            <div className="text-center text-muted-foreground flex flex-col items-center">
              <Calculator className="w-10 h-10 mb-3 opacity-20 text-emerald-400" />
              <p className="text-sm font-mono font-medium">
                Enter your salary figures above. Results appear instantly as you type.
              </p>
            </div>
          ) : (
            <div className="space-y-5 animate-fade-in">
              <div className="text-center pb-4 border-b border-border/40">
                <p className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-widest mb-1">
                  Eligible Tax-Free HRA Exemption
                </p>
                <p className="font-display text-4xl font-black text-foreground">
                  ₹{result.exemption.toLocaleString("en-IN")}
                </p>
                <div className="inline-flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs px-3 py-1 rounded-full mt-3 font-mono font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {result.ruleApplied}
                </div>
              </div>

              <div className="space-y-3">
                <p className="text-[11px] font-mono font-bold text-muted-foreground uppercase tracking-wider">
                  The 3 Statutory Limits Breakdown
                </p>
                <div className="flex justify-between items-center text-xs font-mono p-2 rounded bg-muted/30">
                  <span className="text-muted-foreground">1. Actual Annual HRA</span>
                  <span
                    className={`font-bold ${
                      result.exemption === result.breakdown.actualHra
                        ? "text-emerald-400"
                        : "text-foreground"
                    }`}
                  >
                    ₹{result.breakdown.actualHra.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs font-mono p-2 rounded bg-muted/30">
                  <span className="text-muted-foreground">
                    2. {result.isMetro ? "50%" : "40%"} of Annual Basic ({result.isMetro ? "Metro" : "Non-Metro"})
                  </span>
                  <span
                    className={`font-bold ${
                      result.exemption === result.breakdown.percentageOfBasic
                        ? "text-emerald-400"
                        : "text-foreground"
                    }`}
                  >
                    ₹{result.breakdown.percentageOfBasic.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs font-mono p-2 rounded bg-muted/30">
                  <span className="text-muted-foreground">3. Annual Rent - 10% of Basic</span>
                  <span
                    className={`font-bold ${
                      result.exemption === result.breakdown.rentMinus10pctBasic
                        ? "text-emerald-400"
                        : "text-foreground"
                    }`}
                  >
                    ₹{result.breakdown.rentMinus10pctBasic.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>

              <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-3.5 flex gap-3 text-xs font-mono text-foreground">
                <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <span className="text-amber-400 font-bold block mb-0.5">Remaining Taxable HRA:</span>
                  <span>
                    ₹{result.remainingTaxableHra.toLocaleString("en-IN")} will be included in your gross taxable salary under the Old Regime.
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
