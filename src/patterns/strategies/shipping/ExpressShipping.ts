import type { IShippingStrategy } from './IShippingStrategy.ts';

export class ExpressShipping implements IShippingStrategy {
    name = "빠른 배송";

    calculateFee(weight: number): number {
        return weight * 2.5 + 5000; // 기본료 5000 + 무게 가산
    }

    getEtaDays(): string {
        return "1-2일";
    }
}
