"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type MoneyInputProps = {
    id: string;
    label: string;
    onChange: (newValue: number) => void;
    value: number;
    placeholder?: string;
};

const formatter = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function MoneyInput({ id, label, onChange, value, placeholder }: MoneyInputProps) {
    return (
        <div className="space-y-1.5">
            <Label htmlFor={id}>{label}</Label>
            <Input
                id={id}
                inputMode="decimal"
                startAdornment="R$"
                placeholder={placeholder}
                onChange={(event) => onChange(Number(event.target.value.replace(/\D/g, "")) / 100)}
                value={value > 0 ? formatter.format(value) : ""}
            />
        </div>
    );
}
