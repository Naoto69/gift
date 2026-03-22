import { POST } from "@/app/api/recommend/route";

describe("POST /api/recommend", () => {
  test("正常系", async () => {
    const request = new Request("http://localhost/api/recommend", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        budgetMin: 3000,
        budgetMax: 5000,
        recipientType: "friend",
        gender: "female",
        age: "20s",
        occasion: "birthday",
        interests: ["beauty"],
        ngTags: [],
        trendMode: true,
      }),
    });

    const response = await POST(request);
    const json = await response.json();

    expect(response.status).toBe(200);
    expect(json.meta.total).toBeGreaterThan(0);
    expect(json.items.length).toBeLessThanOrEqual(10);
  });

  test("入力不正", async () => {
    const request = new Request("http://localhost/api/recommend", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        budgetMin: 6000,
        budgetMax: 3000,
      }),
    });

    const response = await POST(request);
    const json = await response.json();

    expect(response.status).toBe(400);
    expect(json.error).toBe("入力が不正です。");
  });

  test("候補なし", async () => {
    const request = new Request("http://localhost/api/recommend", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        budgetMin: 3000,
        budgetMax: 5000,
        recipientType: "child",
        occasion: "fathers_day",
        interests: [],
        ngTags: [],
        trendMode: false,
      }),
    });

    const response = await POST(request);
    const json = await response.json();

    expect(response.status).toBe(200);
    expect(json.meta.total).toBe(0);
    expect(json.items).toEqual([]);
  });
});
