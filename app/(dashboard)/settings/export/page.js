"use client";

import { useEffect, useState } from "react";
import {
  Check,
  Download,
  Eye,
  EyeOff,
  Loader2,
  ShieldAlert,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import DeleteAllPasswords from "@/components/settings/delete-all-passwords";
import {
  countPasswords,
  exportPasswords,
} from "@/lib/actions/password/export.actions";

const STEPS = [
  "Download the file below.",
  "In your new password manager, import it as a CSV file (columns: name, url, password, notes).",
  "Check that everything arrived, then delete the file and empty your bin.",
];

const toFileName = () =>
  `govault-export-${new Date().toISOString().slice(0, 10)}.csv`;

const downloadCsv = (csv) => {
  const url = URL.createObjectURL(
    new Blob([csv], { type: "text/csv;charset=utf-8" }),
  );
  const link = document.createElement("a");

  link.href = url;
  link.download = toFileName();
  link.click();
  URL.revokeObjectURL(url);
};

const toCountLabel = (count) => {
  if (count === null) return "Counting your passwords…";
  if (count === 1) return "1 password will be exported.";

  return `${count} passwords will be exported.`;
};

export default function ExportPage() {
  const [count, setCount] = useState(null);
  const [password, setPassword] = useState("");
  const [isRevealed, setIsRevealed] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState("");
  const [exportedCount, setExportedCount] = useState(null);

  useEffect(() => {
    countPasswords().then((result) => {
      if (result.error) {
        setError(result.error);
        return;
      }

      setCount(result.count);
    });
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (isExporting) return;

    setIsExporting(true);
    setError("");

    const result = await exportPasswords(password);

    setIsExporting(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    downloadCsv(result.csv);
    setPassword("");
    setExportedCount(result.count);
  };

  return (
    <div className="flex flex-col items-start">
      <form
        onSubmit={handleSubmit}
        className="flex w-full flex-col items-start"
      >
        <h1 className="text-xl font-medium">Export</h1>
        <p className="text-sm text-muted-foreground">
          Download every password in your vault as a CSV file you can import
          into another password manager.
        </p>
        <Separator className="my-4" />

        <ol className="mb-6 flex w-full flex-col gap-3">
          {STEPS.map((step, index) => (
            <li key={step} className="flex gap-3 text-sm">
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-muted text-xs font-medium">
                {index + 1}
              </span>
              <span className="pt-0.5">{step}</span>
            </li>
          ))}
        </ol>

        <div className="mb-6 flex w-full gap-3 rounded-lg border border-amber-500/30 bg-amber-500/10 p-4 text-sm">
          <ShieldAlert className="size-5 shrink-0 text-amber-500" />
          <p>
            The file is <strong>not encrypted</strong>. Anyone who opens it can
            read every password, so keep it on your own device and delete it
            once the import is done.
          </p>
        </div>

        <p className="mb-4 text-sm text-muted-foreground">
          {toCountLabel(count)}
        </p>

        <div className="mb-2 grid w-full gap-1.5">
          <Label htmlFor="export-password">Account password</Label>
          <div className="relative">
            <Input
              id="export-password"
              type={isRevealed ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Confirm it's you"
              value={password}
              disabled={isExporting}
              aria-invalid={!!error}
              className="pr-10"
              onChange={(event) => setPassword(event.target.value)}
            />
            <button
              type="button"
              aria-label={isRevealed ? "Hide password" : "Show password"}
              className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-foreground"
              onClick={() => setIsRevealed(!isRevealed)}
            >
              {isRevealed ? (
                <EyeOff className="size-4" />
              ) : (
                <Eye className="size-4" />
              )}
            </button>
          </div>
        </div>

        <p aria-live="polite" className="mb-4 min-h-5 text-sm text-destructive">
          {error}
        </p>

        <Button
          type="submit"
          disabled={isExporting || !password || count === 0}
        >
          {isExporting ? (
            <Loader2 className="mr-2 size-4 animate-spin" />
          ) : (
            <Download className="mr-2 size-4" />
          )}
          {isExporting ? "Preparing file…" : "Export passwords"}
        </Button>

        {exportedCount !== null && (
          <p className="mt-4 flex items-center gap-2 text-sm text-emerald-500">
            <Check className="size-4" />
            Downloaded {exportedCount} password{exportedCount === 1 ? "" : "s"}.
            Remember to delete the file after importing.
          </p>
        )}
      </form>

      <DeleteAllPasswords count={count} onDeleted={() => setCount(0)} />
    </div>
  );
}
