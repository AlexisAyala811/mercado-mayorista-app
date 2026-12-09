// How an amount is calculated: per kilogram of net weight or per sack. Purchase
// settlements, sale lines and freight entries share it, so it lives in the
// common kernel and not in the entity of any one module.
export enum CalculationBasis {
  Kilogram = 'kilogram',
  Sack = 'sack',
}
