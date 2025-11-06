import type { IShippingStrategy } from './strategies/shipping/IShippingStrategy.ts';
import type { IPaymentStrategy } from './strategies/payment/IPaymentStrategy.ts';

export class CheckoutContext {
    private shippingStrategy!: IShippingStrategy;
    private paymentStrategy!: IPaymentStrategy;

    public setShippingStrategy(strategy: IShippingStrategy) {
        this.shippingStrategy = strategy;
    }

    public setPaymentStrategy(strategy: IPaymentStrategy) {
        this.paymentStrategy = strategy;
    }

    public calculateTotal(basePrice: number, weight: number): { total: number; shippingFee: number } {
        if (!this.shippingStrategy) {
            return { total: basePrice, shippingFee: 0 };
        }
        const shippingFee = this.shippingStrategy.calculateFee(weight);
        return {
            total: basePrice + shippingFee,
            shippingFee: shippingFee,
        };
    }

    public processCheckout(basePrice: number, weight: number): string[] {
        const log: string[] = [];
        log.push("--- 🛒 결제 프로세스 시작 ---");

        if (!this.shippingStrategy || !this.paymentStrategy) {
            log.push("🚨 오류: 배송 또는 결제 방법이 선택되지 않았습니다.");
            return log;
        }

        const { total, shippingFee } = this.calculateTotal(basePrice, weight);

        log.push(`상품 금액: ${basePrice.toLocaleString()}원`);
        log.push(`배송 방법: ${this.shippingStrategy.name} (${shippingFee.toLocaleString()}원)`);
        log.push(`결제 방법: ${this.paymentStrategy.name}`);
        log.push(`총 결제 금액: ${total.toLocaleString()}원`);

        log.push("\n--- 결제 시도 ---");
        const paymentResult = this.paymentStrategy.processPayment(total);
        log.push(paymentResult.log);

        if(paymentResult.success) {
            log.push(`예상 도착일: ${this.shippingStrategy.getEtaDays()} 이내`);
            log.push("\n🎉 주문이 성공적으로 완료되었습니다!");
        } else {
            log.push("\n🚨 결제에 실패했습니다.");
        }

        return log;
    }
}