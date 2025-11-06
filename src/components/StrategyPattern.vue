<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { CheckoutContext } from '../patterns/CheckoutContext.ts';

import { StandardShipping } from '../patterns/strategies/shipping/StandardShipping.ts';
import { ExpressShipping } from '../patterns/strategies/shipping/ExpressShipping.ts';
import { LocalPickup } from '../patterns/strategies/shipping/LocalPickup.ts';

import { CreditCardPayment } from '../patterns/strategies/payment/CreditCardPayment.ts';
import { KakaoPayPayment } from '../patterns/strategies/payment/KakaoPayPayment.ts';
import { BankTransferPayment } from '../patterns/strategies/payment/BankTransferPayment.ts';

import type { IShippingStrategy } from '../patterns/strategies/shipping/IShippingStrategy.ts';
import type { IPaymentStrategy } from '../patterns/strategies/payment/IPaymentStrategy.ts';

interface Product {
  id: number;
  name: string;
  price: number;
  weight: number;
  image: string;
}

const products: Product[] = [
  { id: 1, name: "고급 기계식 키보드", price: 120000, weight: 1.5, image: 'https://placehold.co/100x100/e0e0e0/333?text=Keyboard' },
  { id: 2, name: "노이즈 캔슬링 헤드폰", price: 85000, weight: 0.8, image: 'https://placehold.co/100x100/e0e0e0/333?text=Headphone' },
  { id: 3, name: "4K 울트라와이드 모니터", price: 450000, weight: 8.0, image: 'https://placehold.co/100x100/e0e0e0/333?text=Monitor' },
  { id: 4, name: "무선 게이밍 마우스", price: 35000, weight: 0.2, image: 'https://placehold.co/100x100/e0e0e0/333?text=Mouse' },
];

const selectedProduct = ref<Product>(products[0]);

const currentBasePrice = computed(() => selectedProduct.value.price);
const currentItemWeight = computed(() => selectedProduct.value.weight);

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
  return context.calculateTotal(currentBasePrice.value, currentItemWeight.value);
});

watch([selectedProduct, selectedShipping], () => {
  if (selectedProduct.value && selectedShipping.value) {
    context.setShippingStrategy(selectedShipping.value);
    totalInfo.value;
  }
});

function handleCheckout() {
  if (selectedShipping.value && selectedPayment.value && selectedProduct.value) {
    context.setShippingStrategy(selectedShipping.value);
    context.setPaymentStrategy(selectedPayment.value);
    results.value = context.processCheckout(currentBasePrice.value, currentItemWeight.value);
  } else {
    results.value = ["🚨 상품, 배송, 결제 방법을 모두 선택해주세요."];
  }
}
</script>

<template>
  <div class="container">
    <h1>🧠 전략 패턴: E-커머스 결제 시스템</h1>
    <p class="description">
      구매자는 상품, 배송 방법, 결제 방법을 선택합니다. <br>
      각 선택은 독립적인 '전략'으로 캡슐화되어, 복잡한 if/else 없이 유연하게 처리됩니다.
    </p>

    <div class="strategy-ui">

      <div class="product-selection">
        <h3>🛍️ 상품 선택</h3>
        <div class="products-grid">
          <label
              v-for="product in products"
              :key="product.id"
              :class="{ 'product-card': true, 'selected': selectedProduct?.id === product.id }"
          >
            <input type="radio" :value="product" v-model="selectedProduct" />
            <img
                :src="product.image"
                :alt="product.name"
                class="product-image"
                onerror="this.src='https://placehold.co/100x100/e0e0e0/333?text=Image+Error'"
            >
            <div class="product-details">
              <strong>{{ product.name }}</strong>
              <span>{{ product.price.toLocaleString() }}원</span>
              <small>무게: {{ product.weight }}kg</small>
            </div>
          </label>
        </div>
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
                <span>+{{ strategy.calculateFee(currentItemWeight).toLocaleString() }}원</span>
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
                <small v-if="strategy.name === '신용카드'">안전 결제</small>
                <small v-if="strategy.name === '카카오페이'">간편 결제</small>
                <small v-if="strategy.name === '무통장 입금'">계좌이체</small>
              </div>
            </label>
          </div>
        </div>
      </div>

      <div class="summary">
        <h3>최종 결제 금액</h3>
        <p>
          <span>선택 상품</span>
          <span>{{ selectedProduct?.name }}</span>
        </p>
        <p>
          <span>상품 금액</span>
          <span>{{ currentBasePrice.toLocaleString() }}원</span>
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

      <button @click="handleCheckout" class="btn-checkout" :disabled="!selectedProduct || !selectedShipping || !selectedPayment">
        결제하기 ({{ selectedPayment?.name }} 방식)
      </button>

      <div v-if="results.length > 0" class="result">
        <h3>결제 진행 로그</h3>
        <pre>{{ results.join('\n') }}</pre>
      </div>
    </div>
  </div>
</template>

<style>
:root {
  --color-primary: #1a73e8;
  --color-dark: #202124;
  --color-gray: #5f6368;
  --color-light-gray: #f8f9fa;
  --color-border: #dadce0;
  --color-green: #34a853;
  --color-red: #ea4335;
  --color-yellow: #fbbc04;
}
</style>

<style scoped>
.container {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  max-width: 900px; margin: 30px auto; padding: 2.5rem;
  background-color: #ffffff;
  border-radius: 12px;
  box-shadow: 0 10px 40px rgba(0,0,0,0.1);
  color: var(--color-dark);
}

h1 { text-align: center; margin-bottom: 0.5rem; color: var(--color-dark); }
.description {
  text-align: center; color: var(--color-gray);
  margin-bottom: 2.5rem; line-height: 1.6;
  font-size: 1.1rem;
}
h3 {
  color: var(--color-dark);
  border-bottom: 2px solid var(--color-border);
  padding-bottom: 0.5rem;
  margin-bottom: 1.5rem;
}

.product-selection {
  margin-bottom: 3rem;
}

.products-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
}

.product-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 1rem;
  border: 2px solid var(--color-border);
  border-radius: 10px;
  cursor: pointer;
  transition: border-color 0.2s, box-shadow 0.2s, transform 0.2s;
  background-color: var(--color-light-gray);
  position: relative;
}
.product-card:hover {
  border-color: #b0b0b0;
  transform: translateY(-3px);
}
.product-card.selected {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px rgba(26, 115, 232, 0.2);
  transform: translateY(-3px);
}
.product-card input[type="radio"] {
  display: none;
}
.product-image {
  width: 100px;
  height: 100px;
  object-fit: contain;
  border-radius: 8px;
  margin-bottom: 1rem;
  background-color: #ffffff;
  border: 1px solid var(--color-border);
}
.product-details {
  text-align: center;
}
.product-details strong {
  color: var(--color-dark);
  font-size: 1.1rem;
  display: block;
}
.product-details span {
  color: var(--color-primary);
  font-weight: 600;
  display: block;
}
.product-details small {
  color: var(--color-gray);
}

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
  color: var(--color-dark);
}
.option-card .details span {
  color: var(--color-green);
  font-weight: 600;
}
.option-card .details small {
  color: var(--color-gray);
}

.summary {
  margin-top: 2.5rem;
  padding: 1.5rem;
  background: var(--color-light-gray);
  border-radius: 8px;
  border: 1px solid var(--color-border);
}
.summary p {
  display: flex;
  justify-content: space-between;
  margin: 0.75rem 0;
  font-size: 1.1rem;
  color: var(--color-dark);
}
.summary hr {
  border: 0;
  border-top: 1px solid var(--color-border);
  margin: 1rem 0;
}
.summary p.total {
  font-size: 1.4rem;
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
.btn-checkout:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.result { margin-top: 2rem; }
pre {
  padding: 1.5rem;
  background-color: var(--color-dark);
  border-radius: 8px;
  color: #f1f1f1;
  white-space: pre-wrap;
  line-height: 1.7;
  font-size: 0.9rem;
  font-family: 'Courier New', Courier, monospace;
}
</style>