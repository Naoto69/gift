import { POST } from "@/app/api/trend-insights/route";

describe("POST /api/trend-insights", () => {
  test("正常系: 口コミトレンド結果を返す", async () => {
    const request = new Request("http://localhost/api/trend-insights", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        query: "ハンドクリーム",
      }),
    });

    const response = await POST(request);
    const json = await response.json();

    expect(response.status).toBe(200);
    expect(json.query).toBe("ハンドクリーム");
    expect(typeof json.summary).toBe("string");
    expect(Array.isArray(json.attractionPoints)).toBe(true);
    expect(Array.isArray(json.snippets)).toBe(true);
  });

  test("入力不正: 短すぎる検索語", async () => {
    const request = new Request("http://localhost/api/trend-insights", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        query: "a",
      }),
    });

    const response = await POST(request);
    const json = await response.json();

    expect(response.status).toBe(400);
    expect(json.error).toBe("入力が不正です。");
  });
});
