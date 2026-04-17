import { describe, it, expect } from "vitest"
import { z } from "zod"
import { parseBody } from "@/lib/parse-body"
import { HttpError } from "@/server/errors/http-error"

function makeRequest(body: unknown): Request {
  return new Request("http://localhost/test", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })
}

const testSchema = z.object({
  name: z.string().min(3),
  age: z.number().int().positive().optional(),
})

describe("parseBody", () => {
  it("parses valid body", async () => {
    const req = makeRequest({ name: "Test User", age: 25 })
    const result = await parseBody(req, testSchema)
    expect(result).toEqual({ name: "Test User", age: 25 })
  })

  it("throws HttpError for invalid JSON", async () => {
    const req = new Request("http://localhost/test", {
      method: "POST",
      body: "not json",
    })
    await expect(parseBody(req, testSchema)).rejects.toThrow(HttpError)
    try {
      await parseBody(req, testSchema)
    } catch (e) {
      expect((e as HttpError).code).toBe("VALIDATION_ERROR")
    }
  })

  it("throws HttpError for schema violation", async () => {
    const req = makeRequest({ name: "AB" }) // too short
    await expect(parseBody(req, testSchema)).rejects.toThrow(HttpError)
  })

  it("applies defaults from schema", async () => {
    const schemaWithDefault = z.object({
      value: z.string().default("hello"),
    })
    const req = makeRequest({})
    const result = await parseBody(req, schemaWithDefault)
    expect(result.value).toBe("hello")
  })
})
