import { test } from "../../../../utils/fixtures";
import { expect } from "../../../../utils/custom-expect";
import apiConfig from "../../../../framework.config";
import { faker } from "@faker-js/faker";

let expeectError =
  "firstName may only contain letters, numbers, slashes, hyphens, question marks, colons, parentheses, periods, single quotes, plus signs, and spaces (no leading spaces).";
let firstName;
test("Create Client", async ({ api }) => {
  const createResponse = await api
    .path(`/clients/create`)
    .body(apiConfig.mambuClient)
    .postRequest(201);
  const createdClient = createResponse;
  await expect(createdClient).shouldMatchSchema(
    "Mambu-Connector",
    "POST_CreateClientResponse",
  );
  //console.log(createdClient);
});

// Test Cases for firstName
[
  { testData: (firstName = ""), errorMessage: [expeectError] },
  {
    testData: (firstName = 123),
    errorMessage: [expeectError, "firstName must be a string"],
  },
  {
    testData: (firstName = 12.3),
    errorMessage: [expeectError, "firstName must be a string"],
  },
  {
    testData: (firstName = null),
    errorMessage: [expeectError, "firstName must be a string"],
  },
  { testData: (firstName = "SAÜraẞh"), errorMessage: [expeectError] },
].forEach(({ testData, errorMessage }) => {
  test(`Negative- Create Client firstName ${testData}`, async ({ api }) => {
    const createClientResp = await api
      .path(`/clients/create`)
      .body({
        firstName: testData,
        lastName: faker.person.lastName(),
        crmId: faker.string.uuid(),
        principalId: faker.string.uuid(),
        streetAddress: faker.location.streetAddress(true),
        cityAndZipCode: faker.location.zipCode(),
        countryCode: "DE",
      })
      .postRequest(400);

    const createdClient = createClientResp.message;
    await expect(createdClient).shouldEqual(errorMessage);
    //console.log(createdClient);
  });
});
