import type { IPaymentStrategy } from './IPaymentStrategy.ts';

export class KakaoPayPayment implements IPaymentStrategy {
    name = "카카오페이";

    processPayment(amount: number): { success: boolean; log: string } {
        console.log(`[KakaoPay] ${amount}원 QR 생성...`);
        return {
            success: true,
            log: `🟡 카카오페이로 ${amount.toLocaleString()}원 결제 성공`,
        };
    }
}