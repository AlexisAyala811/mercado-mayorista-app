// How an operation is paid: in cash, or on credit with installments. Purchase
// settlements and sales share it, so it lives in the common kernel and not in
// the entity of either module.
export enum PaymentMode {
  Cash = 'cash',
  Credit = 'credit',
}
