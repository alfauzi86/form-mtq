"use client";

import { useActionState } from "react";
import { AlertCircle, CheckCircle2, KeyRound, Loader2, Save } from "lucide-react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import {
  changePasswordAction,
  type PasswordState,
} from "../server/auth-actions";

const initialState: PasswordState = {};

export function AkunForm() {
  const [state, formAction, pending] = useActionState(
    changePasswordAction,
    initialState,
  );

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="current">Password saat ini</Label>
        <Input
          id="current"
          name="current"
          type="password"
          autoComplete="current-password"
          required
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="next">Password baru</Label>
        <Input
          id="next"
          name="next"
          type="password"
          autoComplete="new-password"
          minLength={10}
          required
        />
        <p className="text-[11px] text-muted-foreground">
          Minimal 10 karakter. Gunakan kombinasi huruf, angka, dan simbol.
        </p>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="confirm">Ulangi password baru</Label>
        <Input
          id="confirm"
          name="confirm"
          type="password"
          autoComplete="new-password"
          minLength={10}
          required
        />
      </div>

      {state.error && (
        <Alert variant="error">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span>{state.error}</span>
        </Alert>
      )}
      {state.success && (
        <Alert variant="success">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
          <span>{state.success}</span>
        </Alert>
      )}

      <Button type="submit" disabled={pending}>
        {pending ? <Loader2 className="animate-spin" /> : <Save />}
        Simpan Password
      </Button>
    </form>
  );
}

export function AkunInfo() {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-border bg-muted/40 p-4 text-sm">
      <KeyRound className="mt-0.5 size-4 shrink-0 text-primary" />
      <p className="text-muted-foreground">
        Setelah password diganti, semua sesi login lama otomatis berakhir dan
        Anda perlu masuk kembali.
      </p>
    </div>
  );
}
