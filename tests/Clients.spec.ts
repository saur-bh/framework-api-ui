import { test } from "../utils/fixtures";
import { expect } from "../utils/custom-expect";
import { config, createClient } from "../api-test.config";

test("Get Clients", async ({ api }) => {
  const clientsResponse = await api.path("/clients").getRequest(200);
  const clientsPayload = clientsResponse.clients;
  await expect(clientsPayload).shouldMatchSchema(
    "Clients",
    "GET_Clients",
    true,
  );
  //console.log("I want this clients", { clients: clientsPayload });
  expect(Array.isArray(clientsPayload.client)).toBe(true);
  expect(clientsPayload.client.length).toBeGreaterThan(0);
});

test("Get Client by ID", async ({ api }) => {
  const clientResponse = await api
    .path(`/clients/${config.clientId}`)
    .params({ format: "json" })
    .getRequest(200);
  const client = clientResponse.client;
  await expect(client).shouldMatchSchema("Clients", "GET_Client_By_ID");
  expect(client.id).toBe(config.clientId);
  expect(typeof client.name).toBe("string");
  expect(typeof client.city).toBe("string");
});

test("Get Client Myself", async ({ api }) => {
  const myselfResponse = await api
    .path(`/clients/myself`)
    .params({ format: "json" })
    .getRequest(200);
  const me = myselfResponse.client;
  await expect(me).shouldMatchSchema("Clients", "GET_Client_Myself");
  expect(typeof me.id).toBe("string");
  expect(typeof me.name).toBe("string");
  expect(typeof me.city).toBe("string");
  expect(me.email).toBe(config.userEmail);
  expect(typeof me.plan).toBe("string");
});

test("Create, Update and Delete Client", async ({ api }) => {
  const createResponse = await api
    .path(`/clients`)
    .params({ format: "json" })
    .body(createClient)
    .postRequest(201);
  const createdClient = createResponse.client;
  await expect(createdClient).shouldMatchSchema("Clients", "POST_Client");
  expect(createdClient.country_code).toBe("DE");
  expect(typeof createdClient.id).toBe("string");
  const updateResponse = await api
    .path(`/clients/${createdClient.id}`)
    .params({ format: "json" })
    .body({
      client: {
        email: "imodifiedit@test.com",
      },
    })
    .putRequest(200);
  const updatedClient = updateResponse.client;
  await expect(updatedClient).shouldMatchSchema("Clients", "PUT_Client");
  expect(updatedClient.email).toBe("imodifiedit@test.com");

  const deleteResponse = await api
    .path(`/clients/${createdClient.id}`)
    .params({ format: "json" })
    .deleteRequest(200);

  const deleteNotFoundResponse = await api
    .path(`/clients/${createdClient.id}`)
    .params({ format: "json" })
    .deleteRequest(404);
  expect(deleteNotFoundResponse.errors.error).toBe("item not found");
});
