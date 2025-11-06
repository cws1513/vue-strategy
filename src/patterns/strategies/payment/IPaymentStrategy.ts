export interface IPaymentStrategy {
    name: string;
    processPayment(amount: number): { success: boolean; log: string };
}