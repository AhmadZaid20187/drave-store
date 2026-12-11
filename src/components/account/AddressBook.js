"use client";

import { useState, useTransition } from "react";
import { MapPin, Pencil, Plus, Trash2 } from "lucide-react";
import {
  deleteAddressAction,
  saveAddressAction,
  setDefaultAddressAction,
} from "@/app/(store)/account/actions";
import AddressFields from "@/components/checkout/AddressFields";

// AddressBook: saved addresses as cards, with add, edit, delete and
// "make default". Changes are saved by server actions; the page then
// refreshes with the new list from the server.

const EMPTY = { fullName: "", phone: "", district: "", area: "", address: "" };

function AddressForm({ initial, isDefault, onDone, onCancel }) {
  const [values, setValues] = useState(initial?.address ?? EMPTY);
  const [makeDefault, setMakeDefault] = useState(isDefault);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [pending, startTransition] = useTransition();

  function submit(event) {
    event.preventDefault();
    setFormError("");
    startTransition(async () => {
      const result = await saveAddressAction({ id: initial?.id, address: values, makeDefault });
      if (result?.error) {
        setErrors(result.fieldErrors ?? {});
        setFormError(result.error);
        return;
      }
      onDone();
    });
  }

  return (
    <form onSubmit={submit} noValidate className="border border-ink bg-white p-6">
      <p className="mb-6 text-[11px] font-medium uppercase tracking-[0.2em] text-ink">
        {initial ? "Edit address" : "New address"}
      </p>
      {formError && (
        <p role="alert" className="mb-5 text-sm text-red-600">
          {formError}
        </p>
      )}
      <AddressFields
        idPrefix={initial ? `edit-${initial.id}` : "new-address"}
        values={values}
        errors={errors}
        disabled={pending}
        onChange={(field, value) => {
          setValues((prev) => ({ ...prev, [field]: value }));
          setErrors((prev) => ({ ...prev, [field]: undefined }));
        }}
      />
      <label className="mt-5 flex items-center gap-3 text-sm text-neutral-600">
        <input
          type="checkbox"
          checked={makeDefault}
          onChange={(event) => setMakeDefault(event.target.checked)}
          className="h-4 w-4 accent-ink"
        />
        Use as my default address
      </label>
      <div className="mt-6 flex gap-3">
        <button
          type="submit"
          disabled={pending}
          className="h-11 bg-ink px-6 text-[11px] font-medium uppercase tracking-[0.2em] text-white transition-colors hover:bg-ink-3 disabled:opacity-60"
        >
          {pending ? "Saving…" : "Save address"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={pending}
          className="h-11 border border-neutral-300 px-6 text-[11px] font-medium uppercase tracking-[0.2em] text-ink"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

function AddressCard({ address, onEdit }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  function run(action) {
    setError("");
    startTransition(async () => {
      const result = await action(address.id);
      if (result?.error) setError(result.error);
    });
  }

  return (
    <li className={`flex flex-col border bg-white p-6 text-sm ${address.isDefault ? "border-ink" : "border-line"}`}>
      <div className="mb-3 flex items-start justify-between gap-3">
        <p className="font-medium text-ink">{address.fullName}</p>
        {address.isDefault && (
          <span className="bg-bone px-2 py-1 text-[9px] font-semibold uppercase tracking-[0.2em] text-ink">
            Default
          </span>
        )}
      </div>
      <p className="text-neutral-500">{address.address}</p>
      <p className="text-neutral-500">
        {address.area}, {address.district}
      </p>
      <p className="mb-5 text-neutral-500">{address.phone}</p>

      {error && <p className="mb-3 text-xs text-red-600">{error}</p>}

      <div className={`mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line pt-4 text-[11px] uppercase tracking-[0.2em] ${pending ? "opacity-50" : ""}`}>
        {confirmDelete ? (
          <>
            <span className="normal-case tracking-normal text-red-700">Delete this address?</span>
            <button type="button" disabled={pending} onClick={() => run(deleteAddressAction)} className="text-red-700 hover:underline">
              Delete
            </button>
            <button type="button" disabled={pending} onClick={() => setConfirmDelete(false)} className="text-neutral-500 hover:text-ink">
              Keep
            </button>
          </>
        ) : (
          <>
            <button type="button" disabled={pending} onClick={onEdit} className="flex items-center gap-1.5 text-ink hover:opacity-60">
              <Pencil className="h-3 w-3" strokeWidth={1.5} /> Edit
            </button>
            <button type="button" disabled={pending} onClick={() => setConfirmDelete(true)} className="flex items-center gap-1.5 text-neutral-500 hover:text-red-700">
              <Trash2 className="h-3 w-3" strokeWidth={1.5} /> Delete
            </button>
            {!address.isDefault && (
              <button type="button" disabled={pending} onClick={() => run(setDefaultAddressAction)} className="text-neutral-500 hover:text-ink">
                Make default
              </button>
            )}
          </>
        )}
      </div>
    </li>
  );
}

export default function AddressBook({ addresses, max }) {
  // null = no form, "new" = add form, an address id = editing that address
  const [editing, setEditing] = useState(null);
  const full = addresses.length >= max;

  return (
    <div>
      {editing === "new" && (
        <div className="mb-8">
          <AddressForm
            isDefault={addresses.length === 0}
            onDone={() => setEditing(null)}
            onCancel={() => setEditing(null)}
          />
        </div>
      )}

      {addresses.length === 0 && editing !== "new" ? (
        <div className="flex flex-col items-center border border-line bg-white px-6 py-16 text-center">
          <MapPin className="mb-4 h-10 w-10 text-neutral-300" strokeWidth={1} />
          <p className="mb-2 font-serif text-2xl text-ink">No saved addresses</p>
          <p className="mb-6 text-sm text-neutral-500">Save one to check out faster.</p>
          <button
            type="button"
            onClick={() => setEditing("new")}
            className="inline-flex items-center gap-2 bg-ink px-8 py-4 text-[11px] font-medium uppercase tracking-[0.2em] text-white transition-colors hover:bg-ink-3"
          >
            <Plus className="h-4 w-4" strokeWidth={1.5} /> Add address
          </button>
        </div>
      ) : (
        <ul className="grid gap-6 md:grid-cols-2">
          {addresses.map((address) =>
            editing === address.id ? (
              <li key={address.id} className="md:col-span-2">
                <AddressForm
                  initial={{ id: address.id, address }}
                  isDefault={address.isDefault}
                  onDone={() => setEditing(null)}
                  onCancel={() => setEditing(null)}
                />
              </li>
            ) : (
              <AddressCard key={address.id} address={address} onEdit={() => setEditing(address.id)} />
            )
          )}
          {editing !== "new" && !full && (
            <li>
              <button
                type="button"
                onClick={() => setEditing("new")}
                className="flex h-full min-h-48 w-full flex-col items-center justify-center gap-2 border border-dashed border-neutral-300 text-[11px] uppercase tracking-[0.2em] text-neutral-500 transition-colors hover:border-ink hover:text-ink"
              >
                <Plus className="h-5 w-5" strokeWidth={1.5} />
                Add address
              </button>
            </li>
          )}
        </ul>
      )}

      {full && <p className="mt-6 text-xs text-neutral-500">You can save up to {max} addresses.</p>}
    </div>
  );
}
