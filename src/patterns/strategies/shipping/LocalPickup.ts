import type { IShippingStrategy } from './IShippingStrategy.ts';

export class LocalPickup implements IShippingStrategy {
    name = "매장 픽업";

    calculateFee(_weight: number): number {
        return 0; // 변수 이름에 '_'를 붙여 의도적으로 무시함을 표시
    }

    getEtaDays(): string {
        return "즉시";
    }
}