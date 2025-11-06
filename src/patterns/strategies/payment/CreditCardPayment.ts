import type { IPaymentStrategy } from './IPaymentStrategy.ts';

export class CreditCardPayment implements IPaymentStrategy {
    name = "신용카드";
    processPayment(amount: number): { success: boolean; log: string } {
        console.log(`[CreditCard] ${amount}원 결제 시도...`);
        return {
            success: true,
            log: `💳 신용카드로 ${amount.toLocaleString()}원 결제 성공`,
        };
    }
}