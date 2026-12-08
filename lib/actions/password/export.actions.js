"use server";

import connectToDatabase from "@/lib/database/db";
import Password from "@/lib/database/models/password";
import { correctPassword, isAuthenticated } from "../auth.actions";
import { decrypt } from "./password.actions";

const COLUMNS = ["name", "url", "password", "notes"];
const EMPTY_NOTES = "No notes";
const DELETE_ALL_PHRASE = "delete all passwords";

const toCsvField = (value) => `"${String(value ?? "").replaceAll('"', '""')}"`;

const toUrl = (source) => {
  const trimmed = source.trim();

  if (/\s/.test(trimmed) || !trimmed.includes(".")) return null;

  try {
    return new URL(trimmed.includes("://") ? trimmed : `https://${trimmed}`);
  } catch {
    return null;
  }
};

const toName = (source) =>
  toUrl(source)?.hostname.replace(/^www\./, "") ?? source;

const toRow = ({ source, password, notes }) =>
  [
    toName(source),
    toUrl(source)?.href,
    password,
    notes === EMPTY_NOTES ? "" : notes,
  ]
    .map(toCsvField)
    .join(",");

export const countPasswords = async () => {
  const user = await isAuthenticated();

  if (!user) return { error: "You are signed out. Sign in and try again." };

  await connectToDatabase();

  return { count: await Password.countDocuments({ owner: user._id }) };
};

export const exportPasswords = async (accountPassword) => {
  const user = await isAuthenticated();

  if (!user) return { error: "You are signed out. Sign in and try again." };

  if (!accountPassword) return { error: "Enter your account password." };

  if ((await correctPassword(user._id, accountPassword)) !== true) {
    return { error: "That password is incorrect." };
  }

  try {
    await connectToDatabase();

    const passwords = await Password.find({ owner: user._id }).sort({
      source: 1,
    });

    const rows = await Promise.all(
      passwords.map(async (entry) =>
        toRow({
          source: entry.source,
          password: await decrypt(entry.password),
          notes: entry.notes,
        }),
      ),
    );

    return {
      count: rows.length,
      csv: [COLUMNS.join(","), ...rows].join("\r\n"),
    };
  } catch (error) {
    console.error("exportPasswords error:", error);

    return { error: "The export failed. Try again in a moment." };
  }
};

export const deleteAllPasswords = async ({ accountPassword, confirmation }) => {
  const user = await isAuthenticated();

  if (!user) return { error: "You are signed out. Sign in and try again." };

  if (confirmation.trim().toLowerCase() !== DELETE_ALL_PHRASE) {
    return { error: `Type "${DELETE_ALL_PHRASE}" to confirm.` };
  }

  if ((await correctPassword(user._id, accountPassword)) !== true) {
    return { error: "That password is incorrect." };
  }

  try {
    await connectToDatabase();

    const { deletedCount } = await Password.deleteMany({ owner: user._id });

    return { deletedCount };
  } catch (error) {
    console.error("deleteAllPasswords error:", error);

    return {
      error: "Deleting failed. Nothing may have been removed; try again.",
    };
  }
};
