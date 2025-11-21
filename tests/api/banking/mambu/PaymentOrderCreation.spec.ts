import { test } from "../../../../utils/fixtures";
import { expect } from '@playwright/test';
import { createClientCurrentAccount } from '../../../../helpers/createClientCurrentAccount';
import apiConfig from '../../../../framework.config';


test.beforeAll(async ({ api }) => {
  //console.log('paymentOrderCreation before setup:', paymentOrderCreation);
  const result = await createClientCurrentAccount(api);
  apiConfig.paymentOrderCreation.clientEncodedKey = result.clientEncodedKey;
  apiConfig.paymentOrderCreation.clientId = result.clientId;
  apiConfig.paymentOrderCreation.crmId = apiConfig.mambuClient.crmId;
  console.log('paymentOrderCreation after setup:', apiConfig.paymentOrderCreation);
});
test('Create payment order', async ({ api }) => {
    const createPaymentOrderResponse = await api
        .path(`/payments/create`)
        .body(apiConfig.paymentOrderCreation)
        .postRequest(201);
      const createdPaymentOrder = createPaymentOrderResponse;
      await expect(createdPaymentOrder).shouldMatchSchema("Mambu-Connector", "POST_CreatePaymentOrderResponse");
      expect(createdPaymentOrder).toHaveProperty('id');
      expect(createdPaymentOrder).toHaveProperty('caseId');
      expect(createdPaymentOrder.message).toBe('Payment order created and approved successfully');
    // console.log(createdPaymentOrder);
});

// negative test case
test('Create payment order with invalid clientId', async ({ api }) => {
    const createPaymentOrderResponse = await api
        .path(`/payments/create`)
        .body({
          ...apiConfig.paymentOrderCreation,
          clientEncodedKey: 'invalid-client-id',
        })
        .postRequest(400);
      const createdPaymentOrder = createPaymentOrderResponse;
      //console.log(createdPaymentOrder);
      expect(createdPaymentOrder.errors[0].errorReason).toBe('INVALID_ACCOUNT_HOLDER_ID');
    
});

