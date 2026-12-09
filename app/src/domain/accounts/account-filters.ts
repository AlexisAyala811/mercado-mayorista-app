type AccountReference = {
  id: string;
  kind: "payable" | "receivable";
  state: "open" | "paid" | "voided";
  counterpartyId?: string;
  counterpartyType?: string;
  counterpartyName?: string | null;
};

export type AccountFilters = {
  search: string;
  kind: "all" | AccountReference["kind"];
  state: "all" | AccountReference["state"];
};
export function accountCounterpartyName(account: AccountReference) {
  return (
    account.counterpartyName?.trim() ||
    (account.counterpartyType === "provider"
      ? "Proveedor sin nombre disponible"
      : account.counterpartyType === "buyer"
        ? "Comprador sin nombre disponible"
        : "Contraparte no disponible")
  );
}
