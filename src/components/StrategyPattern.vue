<script setup lang="ts">
import { ref, computed } from 'vue';
import { CheckoutContext } from '../patterns/CheckoutContext.ts';

import { StandardShipping } from '../patterns/strategies/shipping/StandardShipping.ts';
import { ExpressShipping } from '../patterns/strategies/shipping/ExpressShipping.ts';
import { LocalPickup } from '../patterns/strategies/shipping/LocalPickup.ts';

import { CreditCardPayment } from '../patterns/strategies/payment/CreditCardPayment.ts';
import { KakaoPayPayment } from '../patterns/strategies/payment/KakaoPayPayment.ts';
import { BankTransferPayment } from '../patterns/strategies/payment/BankTransferPayment.ts';

import type { IShippingStrategy } from '../patterns/strategies/shipping/IShippingStrategy.ts';
import type { IPaymentStrategy } from '../patterns/strategies/payment/IPaymentStrategy.ts';

const basePrice = 50000;
const itemWeight = 2.5;

const shippingOptions: IShippingStrategy[] = [
  new StandardShipping(),
  new ExpressShipping(),
  new LocalPickup()
];

const paymentOptions: IPaymentStrategy[] = [
  new CreditCardPayment(),
  new KakaoPayPayment(),
  new BankTransferPayment()
];

const selectedShipping = ref<IShippingStrategy | null>(shippingOptions[0]);
const selectedPayment = ref<IPaymentStrategy | null>(paymentOptions[0]);
const results = ref<string[]>([]);

const context = new CheckoutContext();

const totalInfo = computed(() => {
  if (selectedShipping.value) {
    context.setShippingStrategy(selectedShipping.value);
  }
  return context.calculateTotal(basePrice, itemWeight);
});

function handleCheckout() {
  if (selectedShipping.value && selectedPayment.value) {
    context.setShippingStrategy(selectedShipping.value);
    context.setPaymentStrategy(selectedPayment.value);
    results.value = context.processCheckout(basePrice, itemWeight);
  } else {
    results.value = ["🚨 배송 및 결제 방법을 모두 선택해주세요."];
  }
}
</script>

<template>
  <div class="container">
    <h1>🧠 전략 패턴: E-커머스 결제 시스템</h1>
    <div class="strategy-ui">

      <div class="product-info">
        <h3>주문 상품</h3>
        <p>고급 기계식 키보드 (무게: {{ itemWeight }}kg)</p>
        <p class="price">상품 금액: {{ basePrice.toLocaleString() }}원</p>
      </div>

      <div class="strategy-grid">
        <div class="strategy-group">
          <h3>1. 배송 전략 (Strategy)</h3>
          <div class="options-list">
            <label
                v-for="strategy in shippingOptions"
                :key="strategy.name"
                :class="{ 'option-card': true, 'selected': selectedShipping?.name === strategy.name }"
            >
              <input type="radio" :value="strategy" v-model="selectedShipping" />
              <div class="icon">🚚</div>
              <div class="details">
                <strong>{{ strategy.name }}</strong>
                <span>+{{ strategy.calculateFee(itemWeight).toLocaleString() }}원</span>
                <small>{{ strategy.getEtaDays() }} 이내 도착</small>
              </div>
            </label>
          </div>
        </div>

        <div class="strategy-group">
          <h3>2. 결제 전략 (Strategy)</h3>
          <div class="options-list">
            <label
                v-for="strategy in paymentOptions"
                :key="strategy.name"
                :class="{ 'option-card': true, 'selected': selectedPayment?.name === strategy.name }"
            >
              <input type="radio" :value="strategy" v-model="selectedPayment" />
              <div class="icon">💳</div>
              <div class="details">
                <strong>{{ strategy.name }}</strong>
                <small v-if="strategy.name === '신용카드'">모든 카드</small>
                <small v-if="strategy.name === '카카오페이'">수수료 0%</small>
                <small v-if="strategy.name === '무통장 입금'">계좌이체</small>
              </div>
            </label>
          </div>
        </div>
      </div>

      <div class="summary">
        <h3>최종 결제 금액</h3>
        <p>
          <span>상품 금액</span>
          <span>{{ basePrice.toLocaleString() }}원</span>
        </p>
        <p>
          <span>배송비 ({{ selectedShipping?.name }})</span>
          <span>+{{ totalInfo.shippingFee.toLocaleString() }}원</span>
        </p>
        <hr>
        <p class="total">
          <span>총 합계</span>
          <span>{{ totalInfo.total.toLocaleString() }}원</span>
        </p>
      </div>

      <button @click="handleCheckout" class="btn-checkout">
        결제하기 ({{ selectedPayment?.name }} 방식)
      </button>

      <div v-if="results.length > 0" class="result">
        <h3>결제 진행 로그</h3>
        <pre>{{ results.join('\n') }}</pre>
      </div>
    </div>
  </div>
</template>

<style scoped>
:root {
  --color-primary: #1a73e8;
  --color-dark: #202124;
  --color-gray: #5f6368;
  --color-light-gray: #f8f9fa;
  --color-border: #dadce0;
  --color-green: #34a853;
}

.container {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  max-width: 900px; margin: 30px auto; padding: 2rem 2.5rem;
  background-color: #fff; border-radius: 12px;
  box-shadow: 0 10px 40px rgba(0,0,0,0.1);
  color: var(--color-dark);
}

h1 { text-align: center; margin-bottom: 1.5rem; color: black; }
h3 { color: black; border-bottom: 2px solid #eee; padding-bottom: 0.5rem; margin-bottom: 1rem; }

.product-info {
  background: var(--color-light-gray);
  border-radius: 8px;
  padding: 1.5rem;
  margin-bottom: 2rem;
}
.product-info p { margin: 0; }
.product-info .price { font-size: 1.2rem; font-weight: 600; color: var(--color-primary); }

.strategy-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
}

.options-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.option-card {
  display: flex;
  align-items: center;
  padding: 1rem;
  border: 2px solid var(--color-border);
  border-radius: 8px;
  cursor: pointer;
  transition: border-color 0.2s, box-shadow 0.2s;
}
.option-card:hover {
  border-color: #999;
}
.option-card.selected {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 2px rgba(26, 115, 232, 0.2);
}

.option-card input[type="radio"] {
  display: none;
}

.option-card .icon {
  font-size: 1.5rem;
  margin-right: 1rem;
}

.option-card .details {
  display: flex;
  flex-direction: column;
}
.option-card .details strong {
  font-size: 1.1rem;
  color: black;
}
.option-card .details span {
  color: var(--color-green);
  font-weight: 600;
}
.option-card .details small {
  color: var(--color-gray);
}

.summary {
  margin-top: 2rem;
  padding: 1.5rem;
  background: var(--color-light-gray);
  border-radius: 8px;
}
.summary p {
  display: flex;
  justify-content: space-between;
  margin: 0.5rem 0;
  font-size: 1.1rem;
  color: black;
}
.summary hr {
  border: 0;
  border-top: 1px solid var(--color-border);
  margin: 1rem 0;
}
.summary p.total {
  font-size: 1.3rem;
  font-weight: bold;
}
.summary p.total span:last-child {
  color: var(--color-primary);
}

.btn-checkout {
  font-size: 1.2rem;
  font-weight: bold;
  padding: 1rem;
  width: 100%;
  color: white;
  background: var(--color-green);
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease-in-out;
  margin-top: 1.5rem;
}
.btn-checkout:hover {
  background: #2e8c46;
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
}

.result { margin-top: 2rem; }
pre {
  padding: 1.5rem;
  background-color: var(--color-dark);
  border: 1px solid var(--color-border);
  border-radius: 8px;
  color: #f1f1f1;
  white-space: pre-wrap;
  line-height: 1.7;
  font-size: 0.9rem;
  font-family: 'Courier New', Courier, monospace;
}
</style>>