import { RequestHandler } from '../utils/request-handler';
import apiConfig from '../framework.config';

export type CreateClientResponse = {
  message: string;
  clientId: string;
  clientEncodedKey: string;
  accountId: string;
  internalAccountId: string;
};

export async function createClientCurrentAccount(
  api: RequestHandler,
): Promise<CreateClientResponse> {
  try {
    const createClientResponse = await api
      .path(`/clients/create`)
      .body(apiConfig.paymentOrderClient)
      .clearAuth()
      .postRequest(201);
    return createClientResponse as CreateClientResponse;
  } catch (error) {
    if (error instanceof Error) {
      Error.captureStackTrace(error, createClientCurrentAccount);
    }
    throw error;
  }
}
