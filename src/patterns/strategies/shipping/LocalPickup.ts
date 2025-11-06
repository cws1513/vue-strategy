import type { IShippingStrategy } from './IShippingStrategy.ts';

export class LocalPickup implements IShippingStrategy {
    name = "매장 픽업";
    calculateFee(_weight: number): number {
        return 0;
    }
    getEtaDays(): string {
        return "즉시";
    }
}