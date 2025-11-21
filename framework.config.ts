import {  faker } from "@faker-js/faker";
const processENV = process.env.TEST_ENV;
const env = processENV || "Banking-Aifinyo-QA";
console.log("Test environment is: " + env);

const config = {
  apiUrl: process.env.STG_API_URL || "",
  uiUrl: process.env.STG_UI_URL || "",
  userEmail: process.env.STG_UI_USR_EMAIL || "",
  userPassword: process.env.STG_UI_USR_PWD || "",
  apiKey: process.env.STG_API_Key || "",
  uiLang: process.env.STG_UI_LANG || "en-GB",
  clientId: "9532",
  // Optional UI login selector configuration per app. Override as needed.
  uiLogin: {
    titleBefore: "Aifinyo Auth - Sign In",
    titleAfter: "aifinyo Banking",
    emailLabel: "Email address",
    passwordLabel: "Password",
    submitButtonName: "Sign in",
  },
};

const createClient = {
  client: {
    due_days_type: "SETTINGS",
    bank_name: faker.company.name(),
    bank_iban: faker.finance.iban({ formatted: true, countryCode: "DE" }),
    sepa_mandate_date: faker.date.past().toISOString().slice(0, 10),
    country_code: "DE",
    net_gross: "SETTINGS",
    locale: "de_DE",
    dunning_run: "1",
    email: `client.test+${faker.string.numeric(5)}@billomat.com`,
    discount_days_type: "SETTINGS",
    city: faker.location.city(),
    phone: faker.phone.number(),
    reminder_due_days_type: "SETTINGS",
    street: faker.location.streetAddress(),
    debitor_account_number: faker.finance.accountNumber(),
    tax_rule: "COUNTRY",
    www: faker.internet.url(),
    fax: faker.phone.number(),
    bank_account_owner: faker.person.fullName(),
    id: "",
    bank_account_number: faker.finance.accountNumber(),
    sepa_mandate: "",
    offer_validity_days_type: "SETTINGS",
    zip: faker.location.zipCode(),
    name: faker.company.name(),
    discount_rate_type: "SETTINGS",
    reduction: String(faker.number.int({ min: 0, max: 10 })),
    discount_rate: faker.number.int({ min: 1, max: 10 }),
    bank_number: faker.finance.routingNumber(),
    note: "Portal-ID: 5c10edf560896533d54c5b14",
    archived: "0",
  },
};

const mambuClient= 
  {
    "firstName": faker.person.firstName(),
    "lastName": faker.person.lastName(),
    "crmId": faker.string.uuid(),
    "principalId": faker.string.uuid(),
    "streetAddress": faker.location.streetAddress(true),
    "cityAndZipCode": faker.location.zipCode(),
    "countryCode": "DE"
  }
const paymentOrderClient= 
  {
    "firstName": faker.person.firstName(),
    "lastName": faker.person.lastName(),
    "crmId": faker.string.uuid(),
    "principalId": faker.string.uuid(),
    "streetAddress": faker.location.streetAddress(true),
    "cityAndZipCode": faker.location.zipCode(),
    "countryCode": "DE"
  }
const paymentOrderCreation = {
  amount: faker.number.int({ min: 100, max: 100000 }), // Represents 1500.99 Eur
  reference: `INVOICE-${faker.number.int({ max: 10000 })}`,
  bank_code: "BNPAFRPPXXX",
  beneficiary_name: faker.person.fullName(),
  beneficiary_iban: faker.finance.iban({ formatted: true, countryCode: "DE" }),
  // Identifiers populated before tests
  clientEncodedKey: "",
  crmId: "",
  clientId: "",
};

const apiConfig = {
  config,
  createClient,
  mambuClient,
  paymentOrderClient,
  paymentOrderCreation,
};

export default apiConfig;
