export interface IShippingStrategy {
    name: string;
    calculateFee(weight: number): number;
    getEtaDays(): string;
}