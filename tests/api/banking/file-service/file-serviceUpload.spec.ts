// file-service API testinbg
import { test } from "../../../../utils/fixtures";
import { expect } from "../../../../utils/custom-expect";
import apiConfig from "../../../../framework.config";
import { faker } from "@faker-js/faker";
import fs from "fs";
import path from "path";

const testdata = [
  {
    filepath: 'tests/api/banking/file-service/uploads/withxml.pdf'
  },
  {
    filepath: 'tests/api/banking/file-service/uploads/A66098-1503.pdf'
  },
  {
    filepath: "tests/api/banking/file-service/uploads/NOXML.pdf"
  },
].forEach(({filepath})=>{


test(`Upload file ${filepath}`, async ({ api }) => {
  const uploadResponse = await api
    .url('https://file-service.aifinyo.dev')
    .path(`/files`)
    .clearAuth()
    .headers({})
    .multipart({
      file: {
        name: "withxml.pdf",
        mimeType: 'application/pdf',
        buffer: fs.readFileSync(path.resolve(filepath)),
      },
      origin: 'money-transfer',
      skipExtraction: true,
      documentType: 'invoice',
      context: 'money-transfer',
    })
    .postRequest(201);
  const uploadResponseJSON = uploadResponse;

//console.log(uploadResponseJSON);
});

});