"use client";

import { useActionState } from "react";
import { Globe, Plus, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/form-field";
import { IDLE_STATE } from "@/lib/actions/state";
import { useActionToast } from "@/lib/actions/use-action-toast";
import { addDomainAction, removeDomainAction } from "@/lib/workspace/actions";

interface DomainsManagerProps {
  domains: string[];
  maxDomains: number;
}

/** Allowed-domain list + add form. All mutations are Server Actions (real DB). */
export function DomainsManager({ domains, maxDomains }: DomainsManagerProps) {
  const t = useTranslations("workspace.connect");
  const [state, addDomain, isAdding] = useActionState(addDomainAction, IDLE_STATE);
  useActionToast(state, "feedback");

  const isFull = domains.length >= maxDomains;

  return (
    <div>
      <form action={addDomain} className="flex flex-col gap-2 sm:flex-row sm:items-end">
        <div className="flex-1" dir="ltr">
          <TextField
            id="new-domain"
            name="domain"
            inputMode="url"
            autoComplete="off"
            spellCheck={false}
            className="text-start"
            label={t("domainLabel")}
            placeholder={t("domainPlaceholder")}
            defaultValue={state.values?.domain}
            disabled={isFull}
            required
          />
        </div>
        <Button type="submit" disabled={isAdding || isFull} className="inline-flex items-center justify-center gap-1.5 disabled:opacity-60">
          <Plus className="h-4 w-4" />
          {t("addDomain")}
        </Button>
      </form>
      <p className="mt-2 text-xs text-gray-400">{t("domainsCount", { count: domains.length, max: maxDomains })}</p>

      {domains.length === 0 ? (
        <p className="mt-4 rounded-lg border border-dashed border-gray-200 px-4 py-6 text-center text-sm text-gray-400">
          {t("noDomains")}
        </p>
      ) : (
        <ul className="mt-4 divide-y divide-gray-100 rounded-lg border border-gray-100">
          {domains.map((domain) => (
            <DomainRow key={domain} domain={domain} />
          ))}
        </ul>
      )}
    </div>
  );
}

function DomainRow({ domain }: { domain: string }) {
  const t = useTranslations("workspace.connect");
  const [state, removeDomain, isRemoving] = useActionState(removeDomainAction, IDLE_STATE);
  useActionToast(state, "feedback");

  return (
    <li className="flex items-center justify-between gap-3 px-3 py-2.5">
      <span className="flex min-w-0 items-center gap-2.5">
        <Globe className="h-4 w-4 shrink-0 text-brand-600" />
        <span dir="ltr" className="truncate text-sm text-gray-700">
          {domain}
        </span>
      </span>
      <form action={removeDomain}>
        <input type="hidden" name="domain" value={domain} />
        <button
          type="submit"
          disabled={isRemoving}
          aria-label={t("removeDomain", { domain })}
          className="rounded-md p-1.5 text-gray-400 transition-colors hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </form>
    </li>
  );
}
