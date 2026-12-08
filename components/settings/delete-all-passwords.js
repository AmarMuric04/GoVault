"use client";

import { useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { deleteAllPasswords } from "@/lib/actions/password/export.actions";

const PHRASE = "delete all passwords";

export default function DeleteAllPasswords({ count, onDeleted }) {
  const [confirmation, setConfirmation] = useState("");
  const [password, setPassword] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState("");
  const [deletedCount, setDeletedCount] = useState(null);

  const isConfirmed = confirmation.trim().toLowerCase() === PHRASE;

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (isDeleting || !isConfirmed) return;

    setIsDeleting(true);
    setError("");

    const result = await deleteAllPasswords({
      accountPassword: password,
      confirmation,
    });

    setIsDeleting(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    setPassword("");
    setConfirmation("");
    setDeletedCount(result.deletedCount);
    onDeleted();
  };

  if (deletedCount !== null) {
    return (
      <section className="mt-10 w-full rounded-lg border border-destructive/40 p-5 text-sm">
        <h2 className="font-medium">All passwords deleted</h2>
        <p className="mt-1 text-muted-foreground">
          Removed {deletedCount} password{deletedCount === 1 ? "" : "s"} from
          your vault.
        </p>
      </section>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-10 flex w-full flex-col items-start rounded-lg border border-destructive/40 p-5"
    >
      <h2 className="font-medium text-destructive">Delete all passwords</h2>
      <p className="mt-1 mb-4 text-sm text-muted-foreground">
        Permanently removes every password in your vault
        {count ? ` (${count})` : ""}. This cannot be undone, so export first.
      </p>

      <div className="mb-3 grid w-full gap-1.5">
        <Label htmlFor="delete-confirmation">
          Type <span className="font-mono">{PHRASE}</span> to confirm
        </Label>
        <Input
          id="delete-confirmation"
          autoComplete="off"
          spellCheck={false}
          value={confirmation}
          disabled={isDeleting}
          onChange={(event) => setConfirmation(event.target.value)}
        />
      </div>

      <div className="mb-2 grid w-full gap-1.5">
        <Label htmlFor="delete-password">Account password</Label>
        <Input
          id="delete-password"
          type="password"
          autoComplete="current-password"
          value={password}
          disabled={isDeleting}
          aria-invalid={!!error}
          onChange={(event) => setPassword(event.target.value)}
        />
      </div>

      <p aria-live="polite" className="mb-4 min-h-5 text-sm text-destructive">
        {error}
      </p>

      <Button
        type="submit"
        variant="destructive"
        disabled={isDeleting || !isConfirmed || !password || count === 0}
      >
        {isDeleting ? (
          <Loader2 className="mr-2 size-4 animate-spin" />
        ) : (
          <Trash2 className="mr-2 size-4" />
        )}
        {isDeleting ? "Deleting…" : "Delete all passwords"}
      </Button>
    </form>
  );
}
