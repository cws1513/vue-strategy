import type { IPaymentStrategy } from './IPaymentStrategy.ts';

export class BankTransferPayment implements IPaymentStrategy {
    name = "무통장 입금";

    processPayment(amount: number): { success: boolean; log: string } {
        const bankAccount = "전북은행 123-456-789";
        console.log(`[Bank] ${bankAccount} 계좌 생성...`);
        return {
            success: true,
            log: `🏦 ${bankAccount}로 ${amount.toLocaleString()}원 입금 대기`,
        };
    }
}