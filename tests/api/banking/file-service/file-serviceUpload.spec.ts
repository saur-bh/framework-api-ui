// file-service API testinbg
import { test } from "../../../../utils/fixtures";
import { expect } from "../../../../utils/custom-expect";
import apiConfig from "../../../../framework.config";
import { faker } from "@faker-js/faker";
import fs from "fs";
import path from "path";

const testdata = [
  {
    filepath: "tests/api/banking/file-service/uploads/withxml.pdf",
    name: "withxml.pdf",
  },
  {
    filepath: "tests/api/banking/file-service/uploads/A66098-1503.pdf",
    name: "A66098-1503.pdf",
  },
  {
    filepath: "tests/api/banking/file-service/uploads/NOXML.pdf",
    name: "NOXML.pdf",
  },
].forEach(({ filepath, name }) => {
  test(`Upload file ${name}`, async ({ api }) => {
    const uploadResponse = await api
      .url("https://file-service.aifinyo.dev")
      .path(`/files`)
      .clearAuth()
      .headers({})
      .multipart({
        file: {
          name: name,
          mimeType: "application/pdf",
          buffer: fs.readFileSync(path.resolve(filepath)),
        },
        origin: "money-transfer",
        skipExtraction: true,
        documentType: "invoice",
        context: "money-transfer",
      })
      .postRequest(201);
    const uploadResponseJSON = uploadResponse;
    expect(uploadResponseJSON).toHaveProperty("id");
    expect(uploadResponseJSON.id).toBeTruthy();
    expect(uploadResponseJSON.origin).toBe("money-transfer");
    await expect(uploadResponseJSON).shouldMatchSchema(
      "File-Service",
      "POST_UploadFileResponse",
    );

    //console.log(uploadResponseJSON);
  });
});
