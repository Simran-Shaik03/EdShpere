import React from 'react';

export function KnobSlider({ label, value, min, max, step = 1, onChange, unit = '', brand }: {
  label: string; value: number; min: number; max: number;
  step?: number; onChange: (v: number) => void; unit?: string;
  brand: any;
}) {
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
        <span className="label" style={{ marginBottom: 0 }}>{label}</span>
        <span style={{ fontSize: 11, fontWeight: 600, color: brand.colors.primary, fontFamily: brand.typography.monoFont }}>
          {value}{unit}
        </span>
      </div>
      <input
        type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        style={{
          width: '100%', height: 4, borderRadius: 2,
          appearance: 'none', cursor: 'pointer', outline: 'none',
          background: `linear-gradient(90deg, ${brand.colors.primary} 0%, ${brand.colors.primary} ${((value - min) / (max - min)) * 100}%, var(--brand-surface-border) ${((value - min) / (max - min)) * 100}%, var(--brand-surface-border) 100%)`,
          accentColor: brand.colors.primary,
        }}
      />
    </div>
  );
}
