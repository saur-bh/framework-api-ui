import { Block, KnownBlock } from "@slack/types";
import { SummaryResults } from "playwright-slack-report/dist/src";

export function generateCustomLayout(
  summaryResults: SummaryResults,
): Array<KnownBlock | Block> {
  // Use 'section' to allow bold/emoji via mrkdwn.
  const header: KnownBlock = {
    type: "section",
    text: { type: "mrkdwn", text: ":rocket: *API Tests — Scopex CI Report*" }, // ← your title
  };

  const summary: KnownBlock = {
    type: "section",
    text: {
      type: "mrkdwn",
      text: `✅ *${summaryResults.passed}*  |  ❌ *${summaryResults.failed}*  |  ⏩ *${summaryResults.skipped}*  (Total *${summaryResults.tests.length}*)`,
    },
  };

  return [header, summary];
}
