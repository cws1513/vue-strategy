import type { IShippingStrategy } from './IShippingStrategy.ts';

export class StandardShipping implements IShippingStrategy {
    name = "일반 배송";

    calculateFee(weight: number): number {
        return weight * 1.5 + 3000; // 기본료 3000 + 무게 가산
    }

    getEtaDays(): string {
        return "3-5일";
    }
}
